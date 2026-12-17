"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
  WandSparkles,
} from "lucide-react";
import type { GrowthSummaryResult } from "@/lib/types";
import { LoadingState } from "@/components/ui/LoadingState";
import { EmptyState } from "@/components/ui/EmptyState";

type GrowthResponse = {
  summary: GrowthSummaryResult;
  cached: boolean;
  reviewCount: number;
  generatedAt: string | null;
  empty: boolean;
};

const TREND_STYLES: Record<string, string> = {
  IMPROVING: "bg-emerald-50 text-success",
  DECLINING: "bg-red-50 text-danger",
  STABLE: "bg-slate-100 text-foreground",
  MIXED: "bg-amber-50 text-warning",
  INSUFFICIENT_DATA: "bg-slate-100 text-muted",
};

export function GrowthSummaryPanel({ autoLoad = true }: { autoLoad?: boolean }) {
  const [data, setData] = useState<GrowthResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (refresh: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/ai/growth-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        setError(payload.error ?? "Unable to generate growth summary");
        return;
      }
      setData(payload.data);
    } catch {
      setError("Network error while generating growth summary");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) {
      void load(false);
    }
  }, [autoLoad, load]);

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-700"><WandSparkles className="h-4 w-4" aria-hidden /></span>
            AI Growth Insights
          </h2>
          <p className="mt-1 text-sm text-muted">
            AI-generated guidance based on your historical reviews, not an
            official employment decision.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={() => load(false)}
            disabled={loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            {data ? "Load Summary" : "Generate Growth Summary"}
          </button>
          {data && !data.empty ? (
            <button
              type="button"
              onClick={() => load(true)}
              disabled={loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2 text-sm font-medium text-foreground transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className="h-4 w-4" aria-hidden />
              Refresh Summary
            </button>
          ) : null}
        </div>
      </div>

      {loading ? (
        <LoadingState label="Generating insights..." variant="summary" />
      ) : null}

      {error ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-warning">
          {error}
        </div>
      ) : null}

      {!loading && data?.empty ? (
        <EmptyState
          title="No reviews to summarize"
          description="No performance reviews yet. Your monthly performance history will appear here once your manager submits your first review."
        />
      ) : null}

      {!loading && data && !data.empty ? (
        <div className="space-y-5 rounded-2xl border border-border/80 bg-card p-4 shadow-[0_3px_14px_rgba(20,33,61,0.035)] sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                TREND_STYLES[data.summary.overallTrend] ?? TREND_STYLES.MIXED
              }`}
            >
              {data.summary.overallTrend.replaceAll("_", " ")}
            </span>
            <span className="text-xs text-muted">
              Based on {data.reviewCount} review
              {data.reviewCount === 1 ? "" : "s"}
              {data.cached ? ", cached" : ", freshly generated"}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-foreground">
            {data.summary.overview}
          </p>

          <InsightList icon={CheckCircle2} title="Key strengths" items={data.summary.strengths} />
          <InsightList
            icon={TrendingUp}
            title="Areas of improvement"
            items={data.summary.improvements}
          />
          <InsightList
            icon={Target}
            title="Focus areas"
            items={data.summary.areasToFocus}
          />
          <InsightList
            icon={Target}
            title="Suggested goals for next month"
            items={data.summary.nextMonthGoals}
          />
        </div>
      ) : null}
    </section>
  );
}

function InsightList({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof Target;
  title: string;
  items: string[];
}) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="h-4 w-4 text-primary" aria-hidden />
        {title}
      </h3>
      <ul className="mt-3 space-y-2 text-sm text-muted">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 leading-6">
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
