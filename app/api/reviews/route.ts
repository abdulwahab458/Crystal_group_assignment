import { requireSession, requireManager } from "@/lib/auth/guards";
import { createReviewSchema } from "@/lib/validations/review";
import {
  createReviewWithAnalysis,
  getEmployeeReviews,
} from "@/lib/services/reviews";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/generated/prisma";
import { overallFromScores } from "@/lib/utils/scores";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api/response";

export async function GET() {
  try {
    const auth = await requireSession();
    if ("response" in auth) return auth.response;

    if (auth.session.role === Role.EMPLOYEE) {
      const reviews = await getEmployeeReviews(auth.session.userId);
      return apiSuccess({
        reviews: reviews.map((review) => ({
          ...review,
          averageScore: overallFromScores(
            review.outputQuality,
            review.attendance,
            review.teamwork
          ),
        })),
      });
    }

    const reviews = await prisma.review.findMany({
      orderBy: { reviewMonth: "desc" },
      include: {
        employee: {
          select: { id: true, name: true, email: true, department: true },
        },
        manager: { select: { id: true, name: true, email: true } },
        aiAnalysis: true,
      },
      take: 200,
    });

    return apiSuccess({
      reviews: reviews.map((review) => ({
        ...review,
        averageScore: overallFromScores(
          review.outputQuality,
          review.attendance,
          review.teamwork
        ),
      })),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireManager();
    if ("response" in auth) return auth.response;

    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(400, "Invalid review data", parsed.error.flatten());
    }

    try {
      const review = await createReviewWithAnalysis(
        auth.session.userId,
        parsed.data
      );
      return apiSuccess(
        {
          ...review,
          averageScore: overallFromScores(
            review.outputQuality,
            review.attendance,
            review.teamwork
          ),
        },
        201
      );
    } catch (error) {
      const status = (error as Error & { status?: number }).status;
      if (status === 404) {
        return apiError(404, "Employee not found");
      }
      if (status === 409) {
        return apiError(409, "A review for this employee and month already exists");
      }
      throw error;
    }
  } catch (error) {
    return handleRouteError(error);
  }
}
