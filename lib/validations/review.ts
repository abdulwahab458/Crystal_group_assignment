import { z } from "zod";

export const scoreSchema = z
  .number()
  .int("Score must be an integer")
  .min(1, "Score must be between 1 and 5")
  .max(5, "Score must be between 1 and 5");

export const createReviewSchema = z.object({
  employeeId: z.string().uuid("Invalid employee ID"),
  reviewMonth: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Review month must be in YYYY-MM format"),
  outputQuality: scoreSchema,
  attendance: scoreSchema,
  teamwork: scoreSchema,
  comment: z
    .string()
    .trim()
    .min(10, "Comment must be at least 10 characters")
    .max(5000, "Comment must be at most 5000 characters"),
  aiAnalysis: z
    .object({
      originalComment: z.string().min(1).max(5000),
      suggestedComment: z.string().min(1).max(5000),
      qualityScore: z.number().int().min(0).max(100),
      isSpecific: z.boolean(),
      hasActionableFeedback: z.boolean(),
      mismatchDetected: z.boolean(),
      issues: z.array(z.unknown()).max(50),
    })
    .optional()
    .nullable(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

export const employeesQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  department: z.string().trim().max(100).optional(),
  status: z.enum(["reviewed", "pending", "all"]).optional().default("all"),
  month: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
});
