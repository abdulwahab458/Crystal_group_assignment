import { prisma } from "@/lib/db";
import { formatReviewMonth } from "@/lib/utils/dates";
import {
  GROWTH_SUMMARY_SYSTEM_PROMPT,
  buildGrowthSummaryUserPrompt,
} from "@/lib/ai/prompts/growth-summary";
import { generateStructuredJson } from "@/lib/ai/gemini";
import {
  growthSummarySchema,
  type GrowthSummaryPayload,
} from "@/lib/validations/ai";

export async function getOrCreateGrowthSummary(
  employeeId: string,
  options: { refresh?: boolean } = {}
): Promise<{
  summary: GrowthSummaryPayload;
  cached: boolean;
  reviewCount: number;
  generatedAt: Date | null;
  empty: boolean;
}> {
  const reviews = await prisma.review.findMany({
    where: { employeeId },
    orderBy: { reviewMonth: "asc" },
    select: {
      id: true,
      reviewMonth: true,
      outputQuality: true,
      attendance: true,
      teamwork: true,
      comment: true,
    },
  });

  if (reviews.length === 0) {
    return {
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
    };
  }

  const latestReviewId = reviews[reviews.length - 1]!.id;

  if (!options.refresh) {
    const cached = await prisma.growthSummary.findFirst({
      where: {
        employeeId,
        latestReviewId,
        reviewCount: reviews.length,
      },
      orderBy: { generatedAt: "desc" },
    });

    if (cached) {
      const parsed = growthSummarySchema.safeParse(cached.summary);
      if (parsed.success) {
        return {
          summary: parsed.data,
          cached: true,
          reviewCount: cached.reviewCount,
          generatedAt: cached.generatedAt,
          empty: false,
        };
      }
    }
  }

  // Insufficient history: do not claim trends; still allow a light summary without inventing trends
  if (reviews.length < 2) {
    const only = reviews[0]!;
    const summary: GrowthSummaryPayload = {
      overallTrend: "INSUFFICIENT_DATA",
      overview: `You currently have one review (${formatReviewMonth(only.reviewMonth)}). Historical trends require at least two monthly reviews.`,
      strengths: [
        `Latest scores — Output Quality ${only.outputQuality}, Attendance ${only.attendance}, Teamwork ${only.teamwork}.`,
      ],
      improvements: [],
      areasToFocus: [
        "Continue performing consistently so month-over-month trends can be identified.",
      ],
      nextMonthGoals: [
        "Discuss clear priorities with your manager for the next review cycle.",
        "Ask for specific examples in feedback so future insights are actionable.",
      ],
    };

    await prisma.growthSummary.deleteMany({ where: { employeeId } });
    await prisma.growthSummary.create({
      data: {
        employeeId,
        summary,
        reviewCount: reviews.length,
        latestReviewId,
      },
    });

    return {
      summary,
      cached: false,
      reviewCount: reviews.length,
      generatedAt: new Date(),
      empty: false,
    };
  }

  const payload = reviews.map((r) => ({
    month: formatReviewMonth(r.reviewMonth),
    outputQuality: r.outputQuality,
    attendance: r.attendance,
    teamwork: r.teamwork,
    comment: r.comment,
  }));

  const summary = await generateStructuredJson({
    systemPrompt: GROWTH_SUMMARY_SYSTEM_PROMPT,
    userPrompt: buildGrowthSummaryUserPrompt(payload),
    schema: growthSummarySchema,
  });

  await prisma.growthSummary.deleteMany({ where: { employeeId } });
  const saved = await prisma.growthSummary.create({
    data: {
      employeeId,
      summary,
      reviewCount: reviews.length,
      latestReviewId,
    },
  });

  return {
    summary,
    cached: false,
    reviewCount: reviews.length,
    generatedAt: saved.generatedAt,
    empty: false,
  };
}
