import { requireManager } from "@/lib/auth/guards";
import { employeesQuerySchema } from "@/lib/validations/review";
import { listEmployeesForManager } from "@/lib/services/reviews";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api/response";

export async function GET(request: Request) {
  try {
    const auth = await requireManager();
    if ("response" in auth) return auth.response;

    const { searchParams } = new URL(request.url);
    const parsed = employeesQuerySchema.safeParse({
      search: searchParams.get("search") ?? undefined,
      department: searchParams.get("department") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      month: searchParams.get("month") ?? undefined,
    });

    if (!parsed.success) {
      return apiError(400, "Invalid query parameters", parsed.error.flatten());
    }

    const employees = await listEmployeesForManager(parsed.data);
    return apiSuccess({ employees });
  } catch (error) {
    return handleRouteError(error);
  }
}
