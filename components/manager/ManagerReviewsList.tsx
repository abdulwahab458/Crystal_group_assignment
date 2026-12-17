"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatReviewMonth } from "@/lib/utils/dates";
import { ArrowUpRight, CalendarDays, UserRound } from "lucide-react";

type ReviewRow = {
  id: string;
  reviewMonth: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  averageScore: number;
  comment: string;
  createdAt: string;
  employee: {
    id: string;
    name: string;
    email: string;
    department: string | null;
  };
};

export function ManagerReviewsList() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/reviews");
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error ?? "Failed to load reviews");
      }
      setReviews(payload.data.reviews);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <div>
      <DashboardHeader
        title="Reviews"
        description="All submitted monthly performance reviews."
      />

      {loading ? <LoadingState variant="list" /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {!loading && !error && reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="Submitted reviews will appear here after you evaluate employees."
        />
      ) : null}

      {!loading && !error && reviews.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_3px_14px_rgba(20,33,61,0.035)]">
          <div className="divide-y divide-border md:hidden">
            {reviews.map((review) => (
              <article key={review.id} className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><UserRound className="h-5 w-5" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{review.employee.name}</p>
                        <p className="mt-0.5 text-xs text-muted">{review.employee.department ?? "No department"}</p>
                      </div>
                      <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-sm font-semibold text-primary">{review.averageScore.toFixed(1)}<span className="ml-1 text-xs font-medium">/ 5</span></span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" aria-hidden />{formatReviewMonth(review.reviewMonth)}</span>
                      <span>Submitted {new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                    <Link href={`/manager/employees/${review.employee.id}`} className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border text-sm font-medium text-foreground transition hover:bg-slate-50">
                      View employee
                      <ArrowUpRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-[700px] w-full text-left text-sm">
              <thead className="border-b border-border bg-slate-50/80 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Employee</th>
                  <th className="px-4 py-3 font-medium">Month</th>
                  <th className="px-4 py-3 font-medium">Average</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr
                    key={review.id}
                    className="border-b border-border/80 last:border-0 hover:bg-slate-50/60"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{review.employee.name}</p>
                      <p className="text-xs text-muted">
                        {review.employee.department ?? "No department"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {formatReviewMonth(review.reviewMonth)}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {review.averageScore.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/manager/employees/${review.employee.id}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
