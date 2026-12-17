"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardPenLine,
  Clock3,
  Eye,
  UserRound,
} from "lucide-react";
import type { EmployeeListItem } from "@/lib/types";

type EmployeeTableProps = {
  employees: EmployeeListItem[];
};

export function EmployeeTable({ employees }: EmployeeTableProps) {
  if (employees.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-4 py-10 text-center text-sm text-muted">
        No employees match your filters.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_3px_14px_rgba(20,33,61,0.035)]">
      <div className="divide-y divide-border md:hidden">
        {employees.map((employee) => (
          <article key={employee.id} className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UserRound className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{employee.name}</p>
                    <p className="mt-0.5 break-all text-xs text-muted">{employee.email}</p>
                  </div>
                  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                    employee.currentMonthStatus === "reviewed"
                      ? "bg-emerald-50 text-success"
                      : "bg-amber-50 text-warning"
                  }`}>
                    {employee.currentMonthStatus === "reviewed"
                      ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      : <Clock3 className="h-3.5 w-3.5" aria-hidden />}
                    {employee.currentMonthStatus === "reviewed" ? "Reviewed" : "Pending"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  <span>{employee.department ?? "No department"}</span>
                  <span>Latest score: <strong className="font-semibold text-foreground">{employee.latestOverall !== null ? employee.latestOverall.toFixed(1) : "Not rated"}</strong></span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/manager/employees/${employee.id}/review`}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                  >
                    <ClipboardPenLine className="h-4 w-4" aria-hidden />
                    {employee.currentMonthStatus === "pending" ? "Review employee" : "New month"}
                  </Link>
                  <Link
                    href={`/manager/employees/${employee.id}`}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground transition hover:bg-slate-50"
                  >
                    <Eye className="h-4 w-4" aria-hidden />
                    View history
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-[760px] w-full text-left text-sm">
          <thead className="border-b border-border bg-slate-50/80 text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Employee</th>
              <th className="px-4 py-3 font-medium">Department</th>
              <th className="px-4 py-3 font-medium">Latest score</th>
              <th className="px-4 py-3 font-medium">This month</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr
                key={employee.id}
                className="border-b border-border/80 last:border-0 hover:bg-slate-50/60"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{employee.name}</p>
                  <p className="text-xs text-muted">{employee.email}</p>
                </td>
                <td className="px-4 py-3 text-foreground">
                  {employee.department ?? "No department"}
                </td>
                <td className="px-4 py-3 text-foreground">
                  {employee.latestOverall !== null
                    ? employee.latestOverall.toFixed(1)
                    : "Not rated"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      employee.currentMonthStatus === "reviewed"
                        ? "bg-emerald-50 text-success"
                        : "bg-amber-50 text-warning"
                    }`}
                  >
                    {employee.currentMonthStatus === "reviewed" ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <Clock3 className="h-3.5 w-3.5" aria-hidden />}
                    {employee.currentMonthStatus === "reviewed"
                      ? "Reviewed"
                      : "Pending"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {employee.currentMonthStatus === "pending" ? (
                      <Link
                        href={`/manager/employees/${employee.id}/review`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white transition hover:bg-primary-hover"
                      >
                        <ClipboardPenLine className="h-3.5 w-3.5" aria-hidden />
                        Review
                      </Link>
                    ) : (
                      <Link
                        href={`/manager/employees/${employee.id}/review`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground transition hover:bg-slate-50"
                      >
                        <ClipboardPenLine className="h-3.5 w-3.5" aria-hidden />
                        New month
                      </Link>
                    )}
                    <Link
                      href={`/manager/employees/${employee.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground transition hover:bg-slate-50"
                    >
                      View history
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
