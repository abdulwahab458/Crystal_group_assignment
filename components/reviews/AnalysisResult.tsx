"use client";

import type { CommentAnalysisResult } from "@/lib/types";
import { AlertTriangle, Check, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";

function StatusPill({
  ok,
  okLabel,
  badLabel,
}: {
  ok: boolean;
  okLabel: string;
  badLabel: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        ok ? "bg-emerald-50 text-success" : "bg-amber-50 text-warning"
      }`}
    >
      {ok ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <AlertTriangle className="h-3.5 w-3.5" aria-hidden />}
      {ok ? okLabel : badLabel}
    </span>
  );
}

type AnalysisResultProps = {
  analysis: CommentAnalysisResult;
  suggestedComment: string;
  onSuggestedChange: (value: string) => void;
  onApply: () => void;
  onKeepOriginal: () => void;
  onReanalyze: () => void;
  stale?: boolean;
  analyzing?: boolean;
};

export function AnalysisResult({
  analysis,
  suggestedComment,
  onSuggestedChange,
  onApply,
  onKeepOriginal,
  onReanalyze,
  stale,
  analyzing,
}: AnalysisResultProps) {
  const qualityTone =
    analysis.qualityScore >= 70
      ? "text-success"
      : analysis.qualityScore >= 40
        ? "text-warning"
        : "text-danger";

  return (
    <div className="space-y-5 rounded-2xl border border-border/80 bg-card p-4 shadow-[0_3px_14px_rgba(20,33,61,0.035)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-700"><ShieldCheck className="h-4 w-4" aria-hidden /></span>
            AI Comment Quality Check
          </h3>
          <p className="mt-1 text-sm text-muted">
            Feedback quality only. AI never changes scores.
          </p>
        </div>
        <p className={`text-2xl font-semibold ${qualityTone}`}>
          {analysis.qualityScore}
          <span className="ml-1 text-sm font-medium text-muted">/ 100</span>
        </p>
      </div>

      {stale ? (
        <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-warning">
          The comment changed after this analysis. Re-analyze for an updated
          suggestion.
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <StatusPill
          ok={analysis.isSpecific}
          okLabel="Specific"
          badLabel="Too generic"
        />
        <StatusPill
          ok={analysis.hasActionableFeedback}
          okLabel="Actionable"
          badLabel="Needs action items"
        />
        <StatusPill
          ok={!analysis.mismatchDetected}
          okLabel="No mismatch"
          badLabel="Possible mismatch"
        />
      </div>

      {analysis.strengths.length > 0 ? (
        <div>
          <p className="text-sm font-medium text-foreground">Strengths</p>
          <ul className="mt-2 space-y-2 text-sm text-muted">
            {analysis.strengths.map((item) => (
              <li key={item} className="flex items-start gap-2 leading-6"><Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden /><span>{item}</span></li>
            ))}
          </ul>
        </div>
      ) : null}

      {analysis.issues.length > 0 ? (
        <div>
          <p className="text-sm font-medium text-foreground">Issues identified</p>
          <ul className="mt-2 space-y-2">
            {analysis.issues.map((issue, index) => (
              <li
                key={`${issue.type}-${index}`}
                className="rounded-lg border border-border bg-slate-50 px-3 py-2 text-sm"
              >
                <p className="font-medium text-foreground">
                  {issue.dimension}: {issue.type.replaceAll("_", " ")}
                </p>
                <p className="mt-1 text-muted">{issue.reason}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div>
        <label
          htmlFor="suggested-comment"
          className="text-sm font-medium text-foreground"
        >
          Suggested comment (editable)
        </label>
        <textarea
          id="suggested-comment"
          value={suggestedComment}
          onChange={(e) => onSuggestedChange(e.target.value)}
          rows={5}
          className="mt-2 w-full resize-y rounded-xl border border-border bg-white px-3 py-3 text-sm leading-6 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={onApply}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover"
        >
          <Check className="h-4 w-4" aria-hidden />
          Apply Suggested Comment
        </button>
        <button
          type="button"
          onClick={onKeepOriginal}
          className="min-h-11 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-slate-50"
        >
          Keep Original Comment
        </button>
        <button
          type="button"
          onClick={onReanalyze}
          disabled={analyzing}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${analyzing ? "animate-spin" : ""}`} aria-hidden />
          {analyzing ? "Re-analyzing..." : "Re-analyze"}
        </button>
      </div>
    </div>
  );
}
