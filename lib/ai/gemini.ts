import { GoogleGenAI } from "@google/genai";
import { ZodError, type ZodType } from "zod";

const DEFAULT_MODEL = "gemini-3.8-flash";

export class AiUnavailableError extends Error {
  status: number;

  constructor(message: string, status = 503) {
    super(message);
    this.name = "AiUnavailableError";
    this.status = status;
  }
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AiUnavailableError(
      "GEMINI_API_KEY is not configured. Add it to .env.local.",
      503
    );
  }
  return new GoogleGenAI({ apiKey });
}

function getModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new AiUnavailableError("AI returned a non-JSON response", 502);
  }
}

export async function generateStructuredJson<T>(options: {
  systemPrompt: string;
  userPrompt: string;
  schema: ZodType<T>;
}): Promise<T> {
  const ai = getClient();
  const model = getModel();

  try {
    const response = await ai.models.generateContent({
      model,
      contents: options.userPrompt,
      config: {
        systemInstruction: options.systemPrompt,
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) {
      throw new AiUnavailableError("AI returned an empty response", 502);
    }

    const parsed = extractJsonObject(text);
    return options.schema.parse(parsed);
  } catch (error) {
    console.log(error)
    if (error instanceof AiUnavailableError) {
      throw error;
    }
    if (error instanceof ZodError) {
      throw new AiUnavailableError(
        "AI returned malformed structured data",
        502
      );
    }

    const message = error instanceof Error ? error.message : String(error);
    const lower = message.toLowerCase();

    if (
      lower.includes("quota") ||
      lower.includes("rate") ||
      lower.includes("429") ||
      lower.includes("resource_exhausted")
    ) {
      throw new AiUnavailableError(
        "AI provider rate limit exceeded. Try again shortly.",
        429
      );
    }

    if (lower.includes("timeout") || lower.includes("deadline")) {
      throw new AiUnavailableError("AI provider timed out", 503);
    }

    if (lower.includes("api key") || lower.includes("permission")) {
      throw new AiUnavailableError("AI provider authentication failed", 503);
    }

    console.log("[Gemini Error]", error);
    throw new AiUnavailableError("AI provider is temporarily unavailable", 503);
    
  }
}
