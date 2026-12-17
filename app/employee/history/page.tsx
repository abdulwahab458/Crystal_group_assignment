"use client";

import { useEffect, useState } from "react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { PerformanceChart } from "@/components/employee/PerformanceChart";
import { ReviewTimeline } from "@/components/employee/ReviewTimeline";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";

export default function EmployeeHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<
    Array<{
      month: string;
      outputQuality: number;
      attendance: number;
      teamwork: number;
    }>
  >([]);
  const [timeline, setTimeline] = useState<
    Array<{
      id: string;
      monthLabel: string;
      createdAt: string;
      outputQuality: number;
      attendance: number;
      teamwork: number;
      averageScore: number;
      comment: string;
      manager?: { name: string } | null;
    }>
  >([]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/employee/dashboard");
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error ?? "Failed to load history");
      }
      setChartData(payload.data.chartData);
      setTimeline(payload.data.timeline);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialHistory() {
      try {
        const response = await fetch("/api/employee/dashboard");
        const payload = await response.json();
        if (!response.ok || !payload.success) {
          throw new Error(payload.error ?? "Failed to load history");
        }
        if (!cancelled) {
          setChartData(payload.data.chartData);
          setTimeline(payload.data.timeline);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load history");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadInitialHistory();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      <DashboardHeader
        title="Performance history"
        description="Your monthly scores and manager feedback over time."
      />
      {loading ? <LoadingState variant="history" /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {!loading && !error ? (
        <>
          <PerformanceChart data={chartData} />
          <ReviewTimeline items={timeline} />
        </>
      ) : null}
    </div>
  );
}
