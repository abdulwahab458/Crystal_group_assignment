import { requireEmployee } from "@/lib/auth/guards";
import { checkAiRateLimit } from "@/lib/ai/rate-limit";
import { AiUnavailableError } from "@/lib/ai/gemini";
import { getOrCreateGrowthSummary } from "@/lib/services/growth";
import { growthSummaryRequestSchema } from "@/lib/validations/ai";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api/response";

export async function POST(request: Request) {
  try {
    const auth = await requireEmployee();
    if ("response" in auth) return auth.response;

    const limit = checkAiRateLimit(auth.session.userId);
    if (!limit.allowed) {
      return apiError(
        429,
        `AI rate limit exceeded. Retry in ${limit.retryAfterSeconds ?? 60} seconds.`
      );
    }

    let body: unknown = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const parsed = growthSummaryRequestSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(400, "Invalid request", parsed.error.flatten());
    }

    try {
      const result = await getOrCreateGrowthSummary(auth.session.userId, {
        refresh: parsed.data.refresh,
      });
      return apiSuccess(result);
    } catch (error) {
      if (error instanceof AiUnavailableError) {
        return apiError(error.status, error.message);
      }
      throw error;
    }
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function GET() {
  try {
    const auth = await requireEmployee();
    if ("response" in auth) return auth.response;

    const { getCachedGrowthSummary } = await import(
      "@/lib/services/growth-cache"
    );
    const { prisma } = await import("@/lib/db");

    const reviewCount = await prisma.review.count({
      where: { employeeId: auth.session.userId },
    });

    if (reviewCount === 0) {
      return apiSuccess({
        summary: {
          overallTrend: "INSUFFICIENT_DATA",
          overview:
            "No performance reviews yet. Your growth summary will appear once your manager submits your first review.",
          strengths: [],
          improvements: [],
          areasToFocus: [],
          nextMonthGoals: [],
        },
        cached: false,
        reviewCount: 0,
        generatedAt: null,
        empty: true,
      });
    }

    const cached = await getCachedGrowthSummary(auth.session.userId);
    if (!cached) {
      return apiSuccess({
        summary: null,
        cached: false,
        reviewCount,
        generatedAt: null,
        empty: false,
        needsGeneration: true,
      });
    }

    return apiSuccess(cached);
  } catch (error) {
    return handleRouteError(error);
  }
}
