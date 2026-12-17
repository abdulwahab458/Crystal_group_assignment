import { requireEmployee } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { getEmployeeReviews } from "@/lib/services/reviews";
import { formatReviewMonth } from "@/lib/utils/dates";
import { overallFromScores } from "@/lib/utils/scores";
import { apiSuccess, handleRouteError } from "@/lib/api/response";

function computeTrend(
  reviewsAsc: Array<{ outputQuality: number; attendance: number; teamwork: number }>
): "IMPROVING" | "DECLINING" | "STABLE" | "MIXED" | "INSUFFICIENT_DATA" {
  if (reviewsAsc.length < 2) return "INSUFFICIENT_DATA";

  const scores = reviewsAsc.map((r) =>
    overallFromScores(r.outputQuality, r.attendance, r.teamwork)
  );
  const firstHalf = scores.slice(0, Math.ceil(scores.length / 2));
  const secondHalf = scores.slice(Math.floor(scores.length / 2));
  const avgFirst =
    firstHalf.reduce((a, b) => a + b, 0) / Math.max(firstHalf.length, 1);
  const avgSecond =
    secondHalf.reduce((a, b) => a + b, 0) / Math.max(secondHalf.length, 1);
  const delta = avgSecond - avgFirst;

  if (Math.abs(delta) < 0.2) return "STABLE";
  if (delta >= 0.2) return "IMPROVING";
  if (delta <= -0.2) return "DECLINING";
  return "MIXED";
}

export async function GET() {
  try {
    const auth = await requireEmployee();
    if ("response" in auth) return auth.response;

    const user = await prisma.user.findUnique({
      where: { id: auth.session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
      },
    });

    const reviews = await getEmployeeReviews(auth.session.userId);
    const reviewsAsc = [...reviews].reverse();

    const overallAverage =
      reviews.length === 0
        ? null
        : Math.round(
            (reviews.reduce(
              (sum, r) =>
                sum +
                overallFromScores(
                  r.outputQuality,
                  r.attendance,
                  r.teamwork
                ),
              0
            ) /
              reviews.length) *
              10
          ) / 10;

    const latest = reviews[0] ?? null;
    const latestScore = latest
      ? overallFromScores(
          latest.outputQuality,
          latest.attendance,
          latest.teamwork
        )
      : null;

    const chartData = reviewsAsc.map((r) => ({
      month: formatReviewMonth(r.reviewMonth),
      reviewMonth: r.reviewMonth,
      outputQuality: r.outputQuality,
      attendance: r.attendance,
      teamwork: r.teamwork,
    }));

    const timeline = reviews.map((r) => ({
      id: r.id,
      reviewMonth: r.reviewMonth,
      monthLabel: formatReviewMonth(r.reviewMonth),
      createdAt: r.createdAt,
      outputQuality: r.outputQuality,
      attendance: r.attendance,
      teamwork: r.teamwork,
      averageScore: overallFromScores(
        r.outputQuality,
        r.attendance,
        r.teamwork
      ),
      comment: r.comment,
      manager: r.manager,
    }));

    return apiSuccess({
      user,
      stats: {
        overallAverage,
        latestScore,
        reviewCount: reviews.length,
        trend: computeTrend(reviewsAsc),
        latestReviewMonth: latest
          ? formatReviewMonth(latest.reviewMonth)
          : null,
      },
      chartData,
      timeline,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
