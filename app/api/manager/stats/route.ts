import { requireManager } from "@/lib/auth/guards";
import { getManagerDashboardStats } from "@/lib/services/reviews";
import { apiSuccess, handleRouteError } from "@/lib/api/response";

export async function GET() {
  try {
    const auth = await requireManager();
    if ("response" in auth) return auth.response;

    const stats = await getManagerDashboardStats();
    return apiSuccess(stats);
  } catch (error) {
    return handleRouteError(error);
  }
}
