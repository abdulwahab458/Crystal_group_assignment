import { z } from "zod";
import { scoreSchema } from "@/lib/validations/review";

export const analyzeCommentInputSchema = z.object({
  scores: z.object({
    outputQuality: scoreSchema,
    attendance: scoreSchema,
    teamwork: scoreSchema,
  }),
  comment: z
    .string()
    .trim()
    .min(5, "Comment must be at least 5 characters")
    .max(5000),
});

export type AnalyzeCommentInput = z.infer<typeof analyzeCommentInputSchema>;

export const commentIssueSchema = z.object({
  dimension: z.enum([
    "outputQuality",
    "attendance",
    "teamwork",
    "overall",
    "none",
  ]),
  type: z.enum([
    "vague",
    "missing_context",
    "not_actionable",
    "possible_mismatch",
    "missing_dimension",
    "other",
  ]),
  reason: z.string().min(1).max(1000),
});

export const commentAnalysisSchema = z.object({
  qualityScore: z.number().int().min(0).max(100),
  isSpecific: z.boolean(),
  hasActionableFeedback: z.boolean(),
  mismatchDetected: z.boolean(),
  issues: z.array(commentIssueSchema).max(20),
  strengths: z.array(z.string().max(500)).max(10),
  suggestedComment: z.string().min(1).max(5000),
});

export type CommentAnalysis = z.infer<typeof commentAnalysisSchema>;

export const growthSummarySchema = z.object({
  overallTrend: z.enum([
    "IMPROVING",
    "DECLINING",
    "STABLE",
    "MIXED",
    "INSUFFICIENT_DATA",
  ]),
  overview: z.string().min(1).max(2000),
  strengths: z.array(z.string().max(500)).max(10),
  improvements: z.array(z.string().max(500)).max(10),
  areasToFocus: z.array(z.string().max(500)).max(10),
  nextMonthGoals: z.array(z.string().max(500)).max(5),
});

export type GrowthSummaryPayload = z.infer<typeof growthSummarySchema>;

export const growthSummaryRequestSchema = z
  .object({
    refresh: z.boolean().optional().default(false),
  })
  .optional()
  .default({ refresh: false });
