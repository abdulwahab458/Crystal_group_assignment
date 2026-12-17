import { requireManager } from "@/lib/auth/guards";
import { checkAiRateLimit } from "@/lib/ai/rate-limit";
import { AiUnavailableError, generateStructuredJson } from "@/lib/ai/gemini";
import {
  COMMENT_QUALITY_SYSTEM_PROMPT,
  buildCommentQualityUserPrompt,
} from "@/lib/ai/prompts/comment-quality";
import {
  analyzeCommentInputSchema,
  commentAnalysisSchema,
} from "@/lib/validations/ai";
import { apiError, apiSuccess, handleRouteError } from "@/lib/api/response";

export async function POST(request: Request) {
  try {
    const auth = await requireManager();
    if ("response" in auth) return auth.response;

    const limit = checkAiRateLimit(auth.session.userId);
    if (!limit.allowed) {
      return apiError(
        429,
        `AI rate limit exceeded. Retry in ${limit.retryAfterSeconds ?? 60} seconds.`
      );
    }

    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > 50_000) {
      return apiError(400, "Request body too large");
    }

    const body = await request.json();
    const parsed = analyzeCommentInputSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(400, "Invalid analysis input", parsed.error.flatten());
    }

    try {
      const analysis = await generateStructuredJson({
        systemPrompt: COMMENT_QUALITY_SYSTEM_PROMPT,
        userPrompt: buildCommentQualityUserPrompt({
          outputQuality: parsed.data.scores.outputQuality,
          attendance: parsed.data.scores.attendance,
          teamwork: parsed.data.scores.teamwork,
          comment: parsed.data.comment,
        }),
        schema: commentAnalysisSchema,
      });

      return apiSuccess(analysis);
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
