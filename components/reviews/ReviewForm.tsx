"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { ScoreLegend, ScoreSelector } from "@/components/reviews/ScoreSelector";
import { CommentAnalyzer } from "@/components/reviews/CommentAnalyzer";
import type { CommentAnalysisResult } from "@/lib/types";
import { toMonthInputValue, currentReviewMonth } from "@/lib/utils/dates";

type EmployeeInfo = {
  id: string;
  name: string;
  email: string;
  department: string | null;
};

type ReviewFormProps = {
  employee: EmployeeInfo;
};

export function ReviewForm({ employee }: ReviewFormProps) {
  const router = useRouter();
  const defaultMonth = useMemo(
    () => toMonthInputValue(currentReviewMonth()),
    []
  );

  const [reviewMonth, setReviewMonth] = useState(defaultMonth);
  const [outputQuality, setOutputQuality] = useState<number | null>(null);
  const [attendance, setAttendance] = useState<number | null>(null);
  const [teamwork, setTeamwork] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState<
    (CommentAnalysisResult & { originalComment: string }) | null
  >(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (
      outputQuality === null ||
      attendance === null ||
      teamwork === null ||
      !comment.trim()
    ) {
      setError("All scores and a comment is required.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: employee.id,
          reviewMonth,
          outputQuality,
          attendance,
          teamwork,
          comment: comment.trim(),
          aiAnalysis: aiAnalysis
            ? {
                originalComment: aiAnalysis.originalComment,
                suggestedComment: aiAnalysis.suggestedComment,
                qualityScore: aiAnalysis.qualityScore,
                isSpecific: aiAnalysis.isSpecific,
                hasActionableFeedback: aiAnalysis.hasActionableFeedback,
                mismatchDetected: aiAnalysis.mismatchDetected,
                issues: aiAnalysis.issues,
              }
            : null,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setError(payload.error ?? "Failed to submit review");
        return;
      }

      setSuccess("Review submitted successfully.");
      setTimeout(() => {
        router.push(`/manager/employees/${employee.id}`);
        router.refresh();
      }, 700);
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-[0_3px_14px_rgba(20,33,61,0.035)] sm:p-6">
        <h2 className="text-lg font-semibold text-foreground">
          Monthly review for {employee.name}
        </h2>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-muted">Email</dt>
            <dd className="mt-1 break-all font-medium text-foreground">{employee.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted">Department</dt>
            <dd className="mt-1 font-medium text-foreground">
              {employee.department ?? "No department"}
            </dd>
          </div>
          <div>
            <label htmlFor="reviewMonth" className="text-muted">
              Review month
            </label>
            <input
              id="reviewMonth"
              type="month"
              required
              value={reviewMonth}
              onChange={(e) => setReviewMonth(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>
        </dl>
      </div>

      <div className="space-y-6 rounded-2xl border border-border/80 bg-card p-4 shadow-[0_3px_14px_rgba(20,33,61,0.035)] sm:p-6">
        <ScoreLegend />
        <ScoreSelector
          label="Output Quality"
          value={outputQuality}
          onChange={setOutputQuality}
          disabled={submitting}
        />
        <ScoreSelector
          label="Attendance"
          value={attendance}
          onChange={setAttendance}
          disabled={submitting}
        />
        <ScoreSelector
          label="Teamwork"
          value={teamwork}
          onChange={setTeamwork}
          disabled={submitting}
        />

        <div>
          <label
            htmlFor="comment"
            className="text-sm font-medium text-foreground"
          >
            Manager comment
          </label>
          <textarea
            id="comment"
            required
            rows={5}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={submitting}
            placeholder="Provide specific, constructive feedback covering strengths and areas to improve."
            className="mt-2 w-full resize-y rounded-xl border border-border bg-white px-3 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
        </div>
      </div>

      <CommentAnalyzer
        scores={{ outputQuality, attendance, teamwork }}
        comment={comment}
        onApplySuggested={setComment}
        onAnalysisSaved={setAiAnalysis}
      />

      {error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}
      {success ? (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
          {success}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
        >
          {submitting ? "Submitting..." : "Submit Review"}
          {!submitting ? <ArrowRight className="h-4 w-4" aria-hidden /> : null}
        </button>
        <button
          type="button"
          onClick={() => router.push("/manager/employees")}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 py-3 text-sm font-medium text-foreground transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Cancel
        </button>
      </div>
    </form>
  );
}
