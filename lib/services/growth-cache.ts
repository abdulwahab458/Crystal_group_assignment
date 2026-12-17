import { prisma } from "@/lib/db";
import { growthSummarySchema, type GrowthSummaryPayload } from "@/lib/validations/ai";

export async function getCachedGrowthSummary(employeeId: string): Promise<{
  summary: GrowthSummaryPayload;
  cached: true;
  reviewCount: number;
  generatedAt: Date;
  empty: false;
} | null> {
  const reviews = await prisma.review.findMany({
    where: { employeeId },
    orderBy: { reviewMonth: "asc" },
    select: { id: true },
  });

  if (reviews.length === 0) return null;

  const latestReviewId = reviews[reviews.length - 1]!.id;
  const cached = await prisma.growthSummary.findFirst({
    where: {
      employeeId,
      latestReviewId,
      reviewCount: reviews.length,
    },
    orderBy: { generatedAt: "desc" },
  });

  if (!cached) return null;

  const parsed = growthSummarySchema.safeParse(cached.summary);
  if (!parsed.success) return null;

  return {
    summary: parsed.data,
    cached: true,
    reviewCount: cached.reviewCount,
    generatedAt: cached.generatedAt,
    empty: false,
  };
}
