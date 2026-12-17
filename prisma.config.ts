import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();
import { defineConfig } from "prisma/config";

/**
 * Prisma CLI configuration (migrations, generate, seed).
 *
 * For Supabase serverless deployments:
 * - DIRECT_URL: session pooler (port 5432) or direct connection — used by migrate
 * - DATABASE_URL: transaction pooler (port 6543, ?pgbouncer=true) — used by the app
 *
 * Falls back to DATABASE_URL when DIRECT_URL is not set (local/dev).
 * A placeholder allows `prisma generate` before credentials are configured.
 */
const directUrl = process.env.DIRECT_URL;
const runtimeUrl = process.env.DATABASE_URL;

const directUrlIsSupabaseDirectHost =
  directUrl?.includes(".supabase.co") &&
  directUrl.includes("://") &&
  directUrl.includes(":5432");

const datasourceUrl =
  (directUrlIsSupabaseDirectHost ? runtimeUrl : directUrl) ||
  runtimeUrl ||
  "postgresql://postgres:postgres@localhost:5432/crystal_group?schema=public";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: datasourceUrl,
  },
});
