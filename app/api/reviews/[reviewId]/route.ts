import { requireSession } from "@/lib/auth/guards";
import { getReviewForUser } from "@/lib/services/reviews";
import { overallFromScores } from "@/lib/utils/scores";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api/response";

type Params = { params: Promise<{ reviewId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const auth = await requireSession();
    if ("response" in auth) return auth.response;

    const { reviewId } = await params;
    const review = await getReviewForUser(reviewId, {
      userId: auth.session.userId,
      role: auth.session.role,
    });

    if (!review) {
      return apiError(404, "Review not found");
    }

    return apiSuccess({
      ...review,
      averageScore: overallFromScores(
        review.outputQuality,
        review.attendance,
        review.teamwork
      ),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
