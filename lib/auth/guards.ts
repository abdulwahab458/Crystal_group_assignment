import { NextResponse } from "next/server";
import { getSession, type SessionPayload } from "@/lib/auth/session";
import type { Role } from "@/lib/generated/prisma";
import { apiError } from "@/lib/api/response";

export async function requireSession(): Promise<
  { session: SessionPayload } | { response: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return { response: apiError(401, "Authentication required") };
  }
  return { session };
}

export async function requireRole(
  role: Role
): Promise<{ session: SessionPayload } | { response: NextResponse }> {
  const result = await requireSession();
  if ("response" in result) return result;
  if (result.session.role !== role) {
    return { response: apiError(403, "You do not have permission to perform this action") };
  }
  return result;
}

export async function requireManager() {
  return requireRole("MANAGER");
}

export async function requireEmployee() {
  return requireRole("EMPLOYEE");
}
