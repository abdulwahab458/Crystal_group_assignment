import type { CSSProperties } from "react";

type LoadingVariant =
  | "manager-dashboard"
  | "employee-dashboard"
  | "history"
  | "list"
  | "summary";

type LoadingStateProps = {
  label?: string;
  variant?: LoadingVariant;
};

function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-slate-200/75 ${className}`}
      style={style}
    />
  );
}

function DashboardHeaderSkeleton() {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border/80 pb-6">
      <div className="space-y-3">
        <Skeleton className="h-8 w-48 max-w-[60vw]" />
        <Skeleton className="h-4 w-72 max-w-[75vw]" />
      </div>
      <Skeleton className="hidden h-11 w-36 sm:block" />
    </div>
  );
}

function StatSkeletons() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-28 max-w-full" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-10 w-10 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ReviewRowsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 border-b border-border/70 px-4 py-4 last:border-b-0 sm:gap-4 sm:px-5"
        >
          <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-36 max-w-[80%]" />
            <Skeleton className="h-3 w-52 max-w-full" />
          </div>
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="hidden h-8 w-20 rounded-full sm:block" />
          <Skeleton className="h-8 w-16 shrink-0 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5">
      <div className="mb-5 flex items-center justify-between">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-4 w-20" />
      </div>
      <div className="flex h-48 items-end gap-3 border-b border-l border-border/70 px-3 sm:h-56 sm:gap-5">
        {[35, 55, 42, 72, 58, 84, 66, 92].map((height, index) => (
          <Skeleton
            key={index}
            className="flex-1 rounded-t-md rounded-b-none"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <div className="mt-4 flex justify-center gap-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

function TimelineSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-3 w-44 max-w-[60vw]" />
            </div>
            <Skeleton className="h-8 w-14" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
          <Skeleton className="mt-4 h-16 w-full" />
        </div>
      ))}
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="space-y-5 rounded-2xl border border-border/80 bg-card p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-8 rounded-lg" />
        <Skeleton className="h-5 w-40" />
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      {[0, 1, 2].map((section) => (
        <div key={section} className="space-y-3 pt-1">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      ))}
    </div>
  );
}

export function LoadingState({
  label = "Loading...",
  variant = "list",
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="space-y-6"
    >
      <span className="sr-only">{label}</span>
      {variant === "manager-dashboard" ? (
        <>
          <DashboardHeaderSkeleton />
          <StatSkeletons />
          <div className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-64 max-w-[75vw]" />
            </div>
            <ReviewRowsSkeleton count={6} />
          </div>
        </>
      ) : null}
      {variant === "employee-dashboard" ? (
        <>
          <DashboardHeaderSkeleton />
          <StatSkeletons />
          <ChartSkeleton />
          <TimelineSkeleton />
        </>
      ) : null}
      {variant === "history" ? (
        <>
          <ChartSkeleton />
          <TimelineSkeleton />
        </>
      ) : null}
      {variant === "summary" ? <SummarySkeleton /> : null}
      {variant === "list" ? <ReviewRowsSkeleton /> : null}
    </div>
  );
}
