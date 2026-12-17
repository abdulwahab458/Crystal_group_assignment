"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { EmployeeTable } from "@/components/employees/EmployeeTable";
import { LoadingState } from "@/components/ui/LoadingState";
import { ErrorState } from "@/components/ui/ErrorState";
import type { EmployeeListItem } from "@/lib/types";

const DEPARTMENTS = [
  "All",
  "Engineering",
  "Product",
  "Design",
  "Marketing",
  "Operations",
  "Human Resources",
];

export function EmployeeDirectory() {
  const [employees, setEmployees] = useState<EmployeeListItem[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [status, setStatus] = useState<"all" | "reviewed" | "pending">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (department !== "All") params.set("department", department);
      if (status !== "all") params.set("status", status);

      const response = await fetch(`/api/employees?${params.toString()}`);
      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.error ?? "Failed to load employees");
      }
      setEmployees(payload.data.employees);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const handle = setTimeout(() => {
      void load();
    }, 250);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, department, status]);

  const pendingCount = useMemo(
    () => employees.filter((e) => e.currentMonthStatus === "pending").length,
    [employees]
  );

  return (
    <div>
      <DashboardHeader
        title="Employees"
        description={`${employees.length} employees shown. ${pendingCount} pending this month.`}
      />

      <div className="mb-5 grid gap-4 rounded-2xl border border-border/80 bg-card p-4 shadow-[0_3px_14px_rgba(20,33,61,0.035)] sm:grid-cols-3 sm:p-5">
        <div>
          <label htmlFor="search" className="text-xs font-semibold text-foreground">
            Search by name
          </label>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees..."
              className="h-11 w-full rounded-xl border border-border bg-white pl-9 pr-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>
        </div>
        <div>
          <label htmlFor="department" className="text-xs font-medium text-muted">
            Department
          </label>
          <select
            id="department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="mt-2 h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="text-xs font-medium text-muted">
            Review status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as "all" | "reviewed" | "pending")
            }
            className="mt-2 h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </div>
      </div>

      {loading ? <LoadingState variant="list" /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {!loading && !error ? <EmployeeTable employees={employees} /> : null}
    </div>
  );
}
