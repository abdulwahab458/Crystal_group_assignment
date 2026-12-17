import { prisma } from "@/lib/db";
import { normalizeReviewMonth, currentReviewMonth } from "@/lib/utils/dates";
import { overallFromScores } from "@/lib/utils/scores";
import type { CreateReviewInput } from "@/lib/validations/review";
import { Prisma, Role } from "@/lib/generated/prisma";

export async function listEmployeesForManager(filters: {
  search?: string;
  department?: string;
  status?: "reviewed" | "pending" | "all";
  month?: string;
}) {
  const reviewMonth = normalizeReviewMonth(
    filters.month ?? currentReviewMonth()
  );

  const employees = await prisma.user.findMany({
    where: {
      role: Role.EMPLOYEE,
      ...(filters.department
        ? { department: filters.department }
        : {}),
      ...(filters.search
        ? {
            OR: [
              { name: { contains: filters.search, mode: "insensitive" } },
              { email: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      department: true,
      employeeReviews: {
        orderBy: { reviewMonth: "desc" },
        take: 1,
        select: {
          id: true,
          reviewMonth: true,
          outputQuality: true,
          attendance: true,
          teamwork: true,
          createdAt: true,
        },
      },
    },
  });

  const currentMonthReviews = await prisma.review.findMany({
    where: {
      reviewMonth,
      employeeId: { in: employees.map((e) => e.id) },
    },
    select: { employeeId: true, id: true },
  });

  const reviewedSet = new Set(currentMonthReviews.map((r) => r.employeeId));

  const mapped = employees.map((employee) => {
    const latest = employee.employeeReviews[0] ?? null;
    const status = reviewedSet.has(employee.id) ? "reviewed" : "pending";
    const latestOverall = latest
      ? overallFromScores(
          latest.outputQuality,
          latest.attendance,
          latest.teamwork
        )
      : null;

    return {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      latestOverall,
      latestReview: latest,
      currentMonthStatus: status as "reviewed" | "pending",
      currentMonthReviewId: currentMonthReviews.find(
        (r) => r.employeeId === employee.id
      )?.id,
    };
  });

  if (filters.status && filters.status !== "all") {
    return mapped.filter((e) => e.currentMonthStatus === filters.status);
  }

  return mapped;
}

export async function getManagerDashboardStats() {
  const reviewMonth = currentReviewMonth();

  const [totalEmployees, reviewsThisMonth, allScores] = await Promise.all([
    prisma.user.count({ where: { role: Role.EMPLOYEE } }),
    prisma.review.findMany({
      where: { reviewMonth },
      select: { outputQuality: true, attendance: true, teamwork: true },
    }),
    prisma.review.findMany({
      select: { outputQuality: true, attendance: true, teamwork: true },
      take: 500,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const completed = reviewsThisMonth.length;
  const pending = Math.max(totalEmployees - completed, 0);

  const scoreSource =
    reviewsThisMonth.length > 0 ? reviewsThisMonth : allScores;
  const averageTeamPerformance =
    scoreSource.length === 0
      ? null
      : Math.round(
          (scoreSource.reduce(
            (sum, r) =>
              sum + overallFromScores(r.outputQuality, r.attendance, r.teamwork),
            0
          ) /
            scoreSource.length) *
            10
        ) / 10;

  return {
    totalEmployees,
    reviewsCompletedThisMonth: completed,
    reviewsPendingThisMonth: pending,
    averageTeamPerformance,
    reviewMonth,
  };
}

export async function createReviewWithAnalysis(
  managerId: string,
  input: CreateReviewInput
) {
  const employee = await prisma.user.findFirst({
    where: { id: input.employeeId, role: Role.EMPLOYEE },
  });

  if (!employee) {
    const error = new Error("Employee not found");
    (error as Error & { status: number }).status = 404;
    throw error;
  }

  const reviewMonth = normalizeReviewMonth(input.reviewMonth);

  const existing = await prisma.review.findUnique({
    where: {
      employeeId_reviewMonth: {
        employeeId: employee.id,
        reviewMonth,
      },
    },
  });

  if (existing) {
    const error = new Error(
      "A review for this employee and month already exists"
    );
    (error as Error & { status: number }).status = 409;
    throw error;
  }

  const review = await prisma.$transaction(async (tx) => {
    const created = await tx.review.create({
      data: {
        employeeId: employee.id,
        managerId,
        reviewMonth,
        outputQuality: input.outputQuality,
        attendance: input.attendance,
        teamwork: input.teamwork,
        comment: input.comment,
      },
      include: {
        employee: {
          select: { id: true, name: true, email: true, department: true },
        },
        manager: { select: { id: true, name: true, email: true } },
      },
    });

    if (input.aiAnalysis) {
      await tx.aIReviewAnalysis.create({
        data: {
          reviewId: created.id,
          originalComment: input.aiAnalysis.originalComment,
          suggestedComment: input.aiAnalysis.suggestedComment,
          qualityScore: input.aiAnalysis.qualityScore,
          isSpecific: input.aiAnalysis.isSpecific,
          hasActionableFeedback: input.aiAnalysis.hasActionableFeedback,
          mismatchDetected: input.aiAnalysis.mismatchDetected,
          issues: input.aiAnalysis.issues as Prisma.InputJsonValue,
        },
      });
    }

    // Invalidate cached growth summaries for this employee
    await tx.growthSummary.deleteMany({
      where: { employeeId: employee.id },
    });

    return created;
  });

  return review;
}

export async function getEmployeeReviews(employeeId: string) {
  return prisma.review.findMany({
    where: { employeeId },
    orderBy: { reviewMonth: "desc" },
    include: {
      manager: { select: { id: true, name: true, email: true } },
      aiAnalysis: true,
    },
  });
}

export async function getReviewForUser(
  reviewId: string,
  session: { userId: string; role: Role }
) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: {
      employee: {
        select: { id: true, name: true, email: true, department: true },
      },
      manager: { select: { id: true, name: true, email: true } },
      aiAnalysis: true,
    },
  });

  if (!review) return null;

  if (session.role === Role.EMPLOYEE && review.employeeId !== session.userId) {
    return null;
  }

  if (session.role === Role.MANAGER && review.managerId !== session.userId) {
    // Managers can view any employee reviews they manage; for this prototype,
    // allow any manager to view reviews (single-manager org).
  }

  return review;
}
