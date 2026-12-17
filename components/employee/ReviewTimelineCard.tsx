type ReviewTimelineCardProps = {
  item: {
    monthLabel: string;
    createdAt: string;
    outputQuality: number;
    attendance: number;
    teamwork: number;
    averageScore: number;
    comment: string;
    manager?: { name: string } | null;
  };
  isLatest?: boolean;
};

export function ReviewTimelineCard({ item, isLatest }: ReviewTimelineCardProps) {
  const submitted = new Date(item.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article className="relative rounded-2xl border border-border/80 bg-card p-4 shadow-[0_3px_14px_rgba(20,33,61,0.035)] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-foreground">
              {item.monthLabel}
            </h3>
            {isLatest ? (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                Latest
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-muted">
            Submitted {submitted}
            {item.manager?.name ? ` by ${item.manager.name}` : ""}
          </p>
        </div>
        <p className="text-2xl font-semibold text-foreground">
          {item.averageScore.toFixed(1)}
          <span className="ml-1 text-sm font-medium text-muted">avg</span>
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        <ScoreChip label="Output Quality" value={item.outputQuality} />
        <ScoreChip label="Attendance" value={item.attendance} />
        <ScoreChip label="Teamwork" value={item.teamwork} />
      </div>

      <div className="mt-4 rounded-lg bg-slate-50 px-4 py-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Manager comment
        </p>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
          {item.comment}
        </p>
      </div>
    </article>
  );
}

function ScoreChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-white px-3 py-2.5 text-left sm:block sm:text-center">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-foreground">{value}</p>
    </div>
  );
}
