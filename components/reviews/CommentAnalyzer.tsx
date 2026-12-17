"use client";

import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import type { CommentAnalysisResult } from "@/lib/types";
import { AnalysisResult } from "@/components/reviews/AnalysisResult";

type StoredAnalysis = CommentAnalysisResult & {
  originalComment: string;
};

type CommentAnalyzerProps = {
  scores: {
    outputQuality: number | null;
    attendance: number | null;
    teamwork: number | null;
  };
  comment: string;
  onApplySuggested: (comment: string) => void;
  onAnalysisSaved: (analysis: StoredAnalysis | null) => void;
};

export function CommentAnalyzer({
  scores,
  comment,
  onApplySuggested,
  onAnalysisSaved,
}: CommentAnalyzerProps) {
  const loadingDialogRef = useRef<HTMLDialogElement>(null);
  const [analysis, setAnalysis] = useState<CommentAnalysisResult | null>(null);
  const [suggested, setSuggested] = useState("");
  const [analyzedComment, setAnalyzedComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canAnalyze =
    scores.outputQuality !== null &&
    scores.attendance !== null &&
    scores.teamwork !== null &&
    comment.trim().length >= 5;

  const stale = Boolean(analysis && comment !== analyzedComment);

  useEffect(() => {
    const dialog = loadingDialogRef.current;
    if (!dialog) return;

    if (loading && !dialog.open) {
      dialog.showModal();
      dialog.focus();
    } else if (!loading && dialog.open) {
      dialog.close();
    }
  }, [loading]);

  async function runAnalysis() {
    if (
      scores.outputQuality === null ||
      scores.attendance === null ||
      scores.teamwork === null
    ) {
      setError("Select all three scores before running AI analysis.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/analyze-comment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scores: {
            outputQuality: scores.outputQuality,
            attendance: scores.attendance,
            teamwork: scores.teamwork,
          },
          comment,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setError(
          payload.error ??
            "AI analysis is unavailable. You can still submit the original comment."
        );
        return;
      }

      const result = payload.data as CommentAnalysisResult;
      setAnalysis(result);
      setSuggested(result.suggestedComment);
      setAnalyzedComment(comment);
      onAnalysisSaved({ ...result, originalComment: comment });
    } catch {
      setError(
        "Network error during AI analysis. Your form data is preserved, and you can submit without AI."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4" aria-busy={loading}>
      <div className="flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-border/80 bg-slate-50/80 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-700"><Sparkles className="h-4 w-4" aria-hidden /></span>
            AI Comment Quality Checker
          </p>
          <p className="text-xs text-muted">
            Optional. Improves feedback quality without changing scores.
          </p>
        </div>
        <button
          type="button"
          onClick={runAnalysis}
          disabled={!canAnalyze || loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Analyze Comment"}
        </button>
      </div>

      {error ? (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-warning">
          {error}
        </div>
      ) : null}

      {analysis ? (
        <AnalysisResult
          analysis={analysis}
          suggestedComment={suggested}
          onSuggestedChange={setSuggested}
          stale={stale}
          analyzing={loading}
          onApply={() => {
            onApplySuggested(suggested);
            setAnalyzedComment(suggested);
            onAnalysisSaved({
              ...analysis,
              suggestedComment: suggested,
              originalComment: analyzedComment,
            });
          }}
          onKeepOriginal={() => {
            onAnalysisSaved({
              ...analysis,
              suggestedComment: suggested,
              originalComment: analyzedComment,
            });
          }}
          onReanalyze={runAnalysis}
        />
      ) : null}

      <dialog
        ref={loadingDialogRef}
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby="comment-analysis-loading-title"
        aria-describedby="comment-analysis-loading-description"
        onCancel={(event) => event.preventDefault()}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0 text-foreground"
      >
        <div className="flex min-h-full items-center justify-center bg-slate-950/55 p-5 backdrop-blur-sm">
          <div
            role="status"
            className="w-full max-w-sm rounded-2xl bg-white px-7 py-8 text-center shadow-2xl"
          >
            <LoaderCircle
              className="mx-auto h-11 w-11 animate-spin text-primary"
              aria-hidden
            />
            <h2
              id="comment-analysis-loading-title"
              className="mt-5 text-lg font-semibold text-foreground"
            >
              Analyzing your comment
            </h2>
            <p
              id="comment-analysis-loading-description"
              className="mt-2 text-sm leading-6 text-muted"
            >
              The AI is checking your feedback. Please wait while the analysis
              finishes.
            </p>
          </div>
        </div>
      </dialog>
    </div>
  );
}
