import { clearSessionCookie } from "@/lib/auth/session";
import { apiSuccess, handleRouteError } from "@/lib/api/response";

export async function POST() {
  try {
    await clearSessionCookie();
    return apiSuccess({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
