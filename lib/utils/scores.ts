export const SCORE_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Below Expectations",
  3: "Meets Expectations",
  4: "Above Expectations",
  5: "Excellent",
};

export function scoreLabel(score: number): string {
  return SCORE_LABELS[score] ?? "Unknown";
}

export function overallFromScores(
  outputQuality: number,
  attendance: number,
  teamwork: number
): number {
  return Math.round(((outputQuality + attendance + teamwork) / 3) * 10) / 10;
}
