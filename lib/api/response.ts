import { NextResponse } from "next/server";
import { ZodError } from "zod";

export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiFailure = {
  success: false;
  error: string;
  details?: unknown;
};

export function apiSuccess<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ success: true, data } satisfies ApiSuccess<T>, {
    status,
  });
}

export function apiError(
  status: number,
  error: string,
  details?: unknown
): NextResponse {
  const body: ApiFailure = { success: false, error };
  if (details !== undefined) {
    body.details = details;
  }
  return NextResponse.json(body, { status });
}

export function fromZodError(error: ZodError): NextResponse {
  return apiError(400, "Invalid input", error.flatten());
}

export function handleRouteError(error: unknown): NextResponse {
  console.error("[API Error]", error);

  if (error instanceof ZodError) {
    return fromZodError(error);
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  ) {
    return apiError(409, "A review for this employee and month already exists");
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code?: string }).code === "string" &&
    (error as { code: string }).code.startsWith("P")
  ) {
    return apiError(503, "Database is temporarily unavailable");
  }

  const message =
    error instanceof Error ? error.message : "An unexpected error occurred";

  if (message.includes("DATABASE_URL")) {
    return apiError(503, "Database is not configured");
  }

  if (message.includes("SESSION_SECRET")) {
    return apiError(500, "Server session configuration is incomplete");
  }

  return apiError(500, "Internal server error");
}
