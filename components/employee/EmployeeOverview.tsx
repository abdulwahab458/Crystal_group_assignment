"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  TrendingUp,
  ClipboardList,
} from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { StatCard } from "@/components/ui/StatCard";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { PerformanceChart } from "@/components/employee/PerformanceChart";
import { ReviewTimeline } from "@/components/employee/ReviewTimeline";
import { GrowthSummaryPanel } from "@/components/employee/GrowthSummaryPanel";
import { EmptyState } from "@/components/ui/EmptyState";

type DashboardData = {
  user: {
    name: string;
    department: string | null;
  };
  stats: {
    overallAverage: number | null;
    latestScore: number | null;
    reviewCount: number;
    trend: string;
    latestReviewMonth: string | null;
  };
  chartData: Array<{
    month: string;
    outputQuality: number;
    attendance: number;
    teamwork: number;
  }>;
  timeline: Array<{
    id: string;
    monthLabel: string;
    createdAt: string;
    outputQuality: number;
    attendance: number;
    teamwork: number;
    averageScore: number;
    comment: string;
    manager?: { name: string } | null;
  }>;
};

export function EmployeeOverview() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/employee/dashboard");
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error ?? "Failed to load dashboard");
      }
      setData(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  if (loading) {
    return (
      <LoadingState
        label="Loading your performance portal..."
        variant="employee-dashboard"
      />
    );
  }
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return null;

  const empty = data.stats.reviewCount === 0;

  return (
    <div className="space-y-8">
      <DashboardHeader
        title={`Welcome, ${data.user.name}`}
        description={`${data.user.department ?? "Crystal Group"}${
          data.stats.latestReviewMonth
            ? `, latest review: ${data.stats.latestReviewMonth}`
            : ", awaiting your first monthly review"
        }`}
      />

      {empty ? (
        <EmptyState
          title="No performance reviews yet"
          description="Your monthly performance history will appear here once your manager submits your first review."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Overall average"
              value={
                data.stats.overallAverage !== null
                  ? data.stats.overallAverage.toFixed(1)
                  : "No data"
              }
              icon={BarChart3}
              tone="blue"
            />
            <StatCard
              title="Latest review score"
              value={
                data.stats.latestScore !== null
                  ? data.stats.latestScore.toFixed(1)
                  : "No data"
              }
              icon={CalendarDays}
              tone="violet"
            />
            <StatCard
              title="Completed reviews"
              value={data.stats.reviewCount}
              icon={ClipboardList}
              tone="emerald"
            />
            <StatCard
              title="Performance trend"
              value={data.stats.trend
                .replaceAll("_", " ")
                .toLowerCase()
                .replace(/^./, (letter) => letter.toUpperCase())}
              icon={TrendingUp}
              tone="amber"
              valueSize="compact"
            />
          </div>

          <section>
            <h2 className="mb-4 text-lg font-semibold text-foreground">Performance history</h2>
            <PerformanceChart data={data.chartData} />
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold text-foreground">Monthly review timeline</h2>
            <ReviewTimeline items={data.timeline} />
          </section>
        </>
      )}

      <GrowthSummaryPanel autoLoad={!empty} />
    </div>
  );
}
