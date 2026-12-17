/**
 * Normalize a date (or YYYY-MM string) to the first day of that month (UTC).
 * Used for reviewMonth uniqueness and consistent storage.
 */
export function normalizeReviewMonth(input: Date | string): Date {
  if (typeof input === "string") {
    // Accept "YYYY-MM" or ISO date strings
    const ym = /^(\d{4})-(\d{2})$/.exec(input);
    if (ym) {
      const year = Number(ym[1]);
      const month = Number(ym[2]);
      if (month < 1 || month > 12) {
        throw new Error("Invalid review month");
      }
      return new Date(Date.UTC(year, month - 1, 1));
    }
    const parsed = new Date(input);
    if (Number.isNaN(parsed.getTime())) {
      throw new Error("Invalid review month");
    }
    return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), 1));
  }

  return new Date(Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), 1));
}

export function formatReviewMonth(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function currentReviewMonth(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export function toMonthInputValue(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function averageScore(
  outputQuality: number,
  attendance: number,
  teamwork: number
): number {
  return Math.round(((outputQuality + attendance + teamwork) / 3) * 10) / 10;
}
