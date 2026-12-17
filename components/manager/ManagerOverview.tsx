"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  CheckCircle2,
  Clock3,
  Gauge,
  ArrowRight,
} from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { StatCard } from "@/components/ui/StatCard";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmployeeTable } from "@/components/employees/EmployeeTable";
import type { EmployeeListItem } from "@/lib/types";
import { formatReviewMonth } from "@/lib/utils/dates";

type Stats = {
  totalEmployees: number;
  reviewsCompletedThisMonth: number;
  reviewsPendingThisMonth: number;
  averageTeamPerformance: number | null;
  reviewMonth: string;
};

export function ManagerOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, empRes] = await Promise.all([
        fetch("/api/manager/stats"),
        fetch("/api/employees?status=pending"),
      ]);
      const statsJson = await statsRes.json();
      const empJson = await empRes.json();

      if (!statsRes.ok || !statsJson.success) {
        throw new Error(statsJson.error ?? "Failed to load stats");
      }
      if (!empRes.ok || !empJson.success) {
        throw new Error(empJson.error ?? "Failed to load employees");
      }

      setStats(statsJson.data);
      setEmployees(empJson.data.employees);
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
        label="Loading manager dashboard..."
        variant="manager-dashboard"
      />
    );
  }
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!stats) return null;

  return (
    <div className="space-y-8">
      <DashboardHeader
        title="Manager overview"
        description={`Tracking ${formatReviewMonth(stats.reviewMonth)} reviews across Crystal Group.`}
        actions={
          <Link
            href="/manager/employees"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover sm:w-auto"
          >
            View all employees
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total employees"
          value={stats.totalEmployees}
          icon={Users}
          tone="blue"
        />
        <StatCard
          title="Reviews completed"
          value={stats.reviewsCompletedThisMonth}
          subtitle="This month"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title="Reviews pending"
          value={stats.reviewsPendingThisMonth}
          subtitle="This month"
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          title="Average team performance"
          value={
            stats.averageTeamPerformance !== null
              ? stats.averageTeamPerformance.toFixed(1)
              : "No data"
          }
          subtitle="Out of 5.0"
          icon={Gauge}
          tone="violet"
        />
      </div>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Pending reviews this month</h2>
            <p className="mt-1 text-sm text-muted">Follow up on the people still waiting for a review.</p>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-warning">{employees.length} pending</span>
        </div>
        <EmployeeTable employees={employees.slice(0, 8)} />
      </section>
    </div>
  );
}
