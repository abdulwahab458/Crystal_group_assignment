# Crystal Group — Monthly Performance Review System

Internal employee performance management application for Crystal Group. Managers submit monthly reviews across **Output Quality**, **Attendance**, and **Teamwork**. Employees view their history, charts, and AI-generated growth insights.

> **Prototype authentication:** Demo credentials are shared below for assignment evaluation. Replace this session model with production identity (SSO / managed auth) before organizational deployment.

---

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide, Recharts |
| Backend | Next.js Route Handlers |
| ORM | Prisma 7 + `@prisma/adapter-pg` |
| Database | Supabase PostgreSQL |
| AI | Google Gemini (`@google/genai`) — server-side only |
| Validation | Zod |
| Auth | Signed HTTP-only session cookies (`jose` + `bcryptjs`) |
| Deploy | Vercel + Supabase |

---

## Features

- Role-based login (Manager / Employee)
- Manager dashboard with live stats, employee list, filters, and review workflow
- Monthly review form with 1–5 score selectors and required comments
- Duplicate review prevention (`employeeId` + `reviewMonth` unique constraint)
- AI Comment Quality Checker (specificity, actionability, missing context, mismatches)
- Employee performance portal with timeline + Recharts history
- AI Growth Summary with caching and invalidation on new reviews
- Server-side authorization on every protected API

---

## Application architecture

```
app/
  api/                 # Route handlers (auth, employees, reviews, AI)
  login/               # Login page
  manager/             # Manager dashboards
  employee/            # Employee dashboards
components/            # Reusable UI
lib/
  ai/                  # Gemini client + prompts + rate limit
  auth/                # Session + guards
  services/            # Domain logic
  validations/         # Zod schemas
  generated/prisma/    # Prisma client (generated)
prisma/
  schema.prisma
  migrations/
  seed.ts
```

---

## Database schema overview

- **User** — managers and employees (`Role`: `MANAGER` | `EMPLOYEE`)
- **Review** — one monthly review per employee (`@@unique([employeeId, reviewMonth])`, score CHECKs 1–5)
- **AIReviewAnalysis** — AI feedback quality analysis linked 1:1 to a review
- **GrowthSummary** — cached employee growth insights (invalidated on new review)

---

## Local installation

```bash
npm install
cp .env.example .env.local
# Fill DATABASE_URL, DIRECT_URL, GEMINI_API_KEY, SESSION_SECRET
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Supabase configuration

1. Create a project at [https://supabase.com](https://supabase.com).
2. Open **Connect** / **Project Settings → Database**.
3. Copy connection strings:
   - **Transaction pooler** (port `6543`) → `DATABASE_URL`  
     Append `?pgbouncer=true` for serverless (Vercel).
   - **Session pooler** (port `5432`) or **Direct** → `DIRECT_URL`  
     Used by Prisma migrations.
4. Paste both into `.env.local` (local) and Vercel Environment Variables (production).

Prisma talks to PostgreSQL directly. This app does **not** require Supabase Auth, anon, or service-role keys.

---

## Gemini API configuration

1. Open [Google AI Studio](https://aistudio.google.com/apikey).
2. Create an API key.
3. Set `GEMINI_API_KEY` in `.env.local` / Vercel.
4. Optional: `GEMINI_MODEL` (default `gemini-2.0-flash`).

AI calls run only in server Route Handlers. The key must never use a `NEXT_PUBLIC_` prefix.

---

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Postgres URL (app runtime) |
| `DIRECT_URL` | Direct/session Postgres URL (migrations) |
| `GEMINI_API_KEY` | Google Gemini API key |
| `SESSION_SECRET` | Secret for signing session cookies (≥16 chars) |
| `NEXT_PUBLIC_APP_URL` | Public app URL |

Generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

See `.env.example` for commented placeholders.

---

## Prisma migrations

```bash
# Apply existing migrations (CI / production / first setup)
npm run db:migrate

# Create a new migration during development (requires DB)
npm run db:migrate:dev

# Regenerate client
npm run db:generate
```

Migrations live in `prisma/migrations/`. The initial migration includes score CHECK constraints.

---

## Seed data

```bash
npm run db:seed
```

Idempotent upserts create:

- 1 manager
- 20 employees
- Sample historical reviews for a subset of employees (demo only)

Passwords are bcrypt-hashed. Re-running seed does not overwrite existing password hashes.

---

## Demo login credentials

| Role | Email | Password |
| --- | --- | --- |
| Manager | `manager@crystal.com` | `manager123` |
| Employee | `employee1@crystal.com` … `employee20@crystal.com` | `employee123` |

Suggested employee with history: `employee1@crystal.com`.

---

## Development commands

```bash
npm run dev          # Next.js development server
npm run build        # prisma generate + production build
npm run start        # start production server
npm run lint         # ESLint
npm run db:generate  # Prisma client
npm run db:migrate   # migrate deploy
npm run db:seed      # seed demo users/reviews
npm run db:studio    # Prisma Studio
```

---

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Set environment variables: `DATABASE_URL`, `DIRECT_URL`, `GEMINI_API_KEY`, `SESSION_SECRET`, `NEXT_PUBLIC_APP_URL`.
4. Build command: `npm run build` (includes `prisma generate`).
5. After first deploy (or via CI), run migrations against production:

```bash
npx prisma migrate deploy
npx prisma db seed
```

Use `DIRECT_URL` for migrate. Do **not** run destructive resets against production.

Session cookies use `Secure` in production and `SameSite=Lax`.

---

## Security notes

- Passwords hashed with bcrypt
- HTTP-only signed cookies; no localStorage auth
- Role and ownership checks on every API
- Secrets stay server-side
- AI endpoints rate-limited (in-memory prototype limiter)
- Demo auth is for assignment use only

---

## Documentation

- [TECHNICAL_DOCUMENTATION.md](./TECHNICAL_DOCUMENTATION.md) — architecture deep dive
- [SUBMISSION_NOTE.md](./SUBMISSION_NOTE.md) — AI integration rationale
