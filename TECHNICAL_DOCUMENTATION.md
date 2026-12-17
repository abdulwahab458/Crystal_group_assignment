# Technical Documentation — Crystal Group Performance Reviews

## Application architecture

The system is a Next.js App Router full-stack application:

- **UI** — React Server Components for shells/layouts; client components for interactive dashboards, forms, charts, and AI panels.
- **API** — Route Handlers under `app/api/*` with consistent `{ success, data | error }` JSON envelopes.
- **Data** — Prisma ORM targeting Supabase PostgreSQL via the `pg` driver adapter (`@prisma/adapter-pg`).
- **AI** — Google Gemini invoked only on the server (`lib/ai/gemini.ts`), with Zod validation of structured JSON outputs.

Middleware enforces coarse route protection (`/manager`, `/employee`, `/login`). Fine-grained authorization is re-validated in every API handler.

## Database design

### User
Stores both managers and employees. `role` is an enum (`MANAGER` | `EMPLOYEE`). Passwords are stored as `passwordHash` only.

### Review
One row per employee per calendar month. `reviewMonth` is normalized to the first day of the month (UTC date). Uniqueness: `(employeeId, reviewMonth)`. Database CHECK constraints enforce scores in `1..5`.

Relations:
- `employee` → User (`EmployeeReviews`)
- `manager` → User (`ManagerReviews`)
- optional `aiAnalysis`

### AIReviewAnalysis
Stores feedback-quality analysis separately from the final manager-approved `Review.comment`. `originalComment` preserves the pre-AI text; `suggestedComment` stores the AI suggestion (which the manager may edit/apply).

### GrowthSummary
Caches structured growth insights per employee. On each new review submission, all cached summaries for that employee are deleted so the next request regenerates against current history.

## Authentication and authorization

1. Login verifies email + bcrypt password hash.
2. Server creates a JWT (`jose`, HS256) containing `userId`, `email`, `role`, `name`.
3. Token is stored in an HTTP-only cookie (`crystal_session`), `Secure` in production, `SameSite=Lax`, 7-day expiry.
4. APIs call `requireSession` / `requireManager` / `requireEmployee`.
5. Employees can only read their own reviews and growth summary (employee ID taken from session, never trusted from the client body for authorization).

This is application-level auth. Supabase RLS is not used because Prisma connects with the database credentials directly.

## AI Comment Quality Checker

- Endpoint: `POST /api/ai/analyze-comment` (manager only)
- Inputs: three scores + comment (Zod-validated)
- Prompt: `lib/ai/prompts/comment-quality.ts`
- Output: quality score (0–100), specificity/actionability flags, mismatch flag, issues, strengths, suggested comment
- Manager remains in control: apply suggestion, keep original, or re-analyze
- AI never modifies numerical scores
- Failures return 429/502/503 without clearing the form

## AI Growth Summary

- Endpoint: `POST /api/ai/growth-summary` (employee only)
- Loads chronological reviews for the session user
- Zero reviews → empty state, no Gemini call
- One review → `INSUFFICIENT_DATA` summary without inventing trends
- Two+ reviews → Gemini structured summary, cached in `GrowthSummary`
- Cache invalidated when a manager submits a new review

## Security considerations

- No secrets in client bundles (`NEXT_PUBLIC_` only for public app URL)
- Zod validation on all user-controlled payloads
- Duplicate review blocked at DB + application layers
- AI rate limiting (in-memory per user; replace with Redis for multi-instance production)
- Password hashes never returned from APIs
- Prototype demo credentials documented as non-production

## Deployment architecture

```
Browser → Vercel (Next.js)
            ├─ Route Handlers / RSC
            ├─ Prisma Client + pg adapter → Supabase Pooler (DATABASE_URL)
            └─ Gemini API (GEMINI_API_KEY)

Prisma CLI migrations → Supabase Direct/Session URL (DIRECT_URL)
```

Build pipeline runs `prisma generate && next build`. Apply migrations with `prisma migrate deploy` using `DIRECT_URL`.
