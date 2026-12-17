import { requireManager } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/generated/prisma";
import { getEmployeeReviews } from "@/lib/services/reviews";
import { overallFromScores } from "@/lib/utils/scores";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api/response";

type Params = { params: Promise<{ employeeId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const auth = await requireManager();
    if ("response" in auth) return auth.response;

    const { employeeId } = await params;

    const employee = await prisma.user.findFirst({
      where: { id: employeeId, role: Role.EMPLOYEE },
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        createdAt: true,
      },
    });

    if (!employee) {
      return apiError(404, "Employee not found");
    }

    const reviews = await getEmployeeReviews(employeeId);
    const enriched = reviews.map((review) => ({
      ...review,
      averageScore: overallFromScores(
        review.outputQuality,
        review.attendance,
        review.teamwork
      ),
    }));

    return apiSuccess({ employee, reviews: enriched });
  } catch (error) {
    return handleRouteError(error);
  }
}
