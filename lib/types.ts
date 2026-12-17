export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: "MANAGER" | "EMPLOYEE";
  department: string | null;
};

export type EmployeeListItem = {
  id: string;
  name: string;
  email: string;
  department: string | null;
  latestOverall: number | null;
  currentMonthStatus: "reviewed" | "pending";
  currentMonthReviewId?: string;
  latestReview: {
    id: string;
    reviewMonth: string;
    outputQuality: number;
    attendance: number;
    teamwork: number;
    createdAt: string;
  } | null;
};

export type CommentAnalysisResult = {
  qualityScore: number;
  isSpecific: boolean;
  hasActionableFeedback: boolean;
  mismatchDetected: boolean;
  issues: Array<{
    dimension: string;
    type: string;
    reason: string;
  }>;
  strengths: string[];
  suggestedComment: string;
};

export type GrowthSummaryResult = {
  overallTrend:
    | "IMPROVING"
    | "DECLINING"
    | "STABLE"
    | "MIXED"
    | "INSUFFICIENT_DATA";
  overview: string;
  strengths: string[];
  improvements: string[];
  areasToFocus: string[];
  nextMonthGoals: string[];
};
