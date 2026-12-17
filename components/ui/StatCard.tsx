import type { LucideIcon } from "lucide-react";

type StatTone = "blue" | "violet" | "emerald" | "amber";
type ValueSize = "default" | "compact";

type StatCardProps = {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: StatTone;
  valueSize?: ValueSize;
};

const TONE_STYLES: Record<
  StatTone,
  { surface: string; border: string; glow: string; accent: string; icon: string }
> = {
  blue: {
    surface: "from-blue-50/90 via-white to-slate-50/50",
    border: "border-blue-100/80",
    glow: "bg-blue-200/40",
    accent: "from-blue-500/80 via-blue-300/35 to-transparent",
    icon: "bg-blue-100/80 text-blue-700",
  },
  violet: {
    surface: "from-violet-50/90 via-white to-slate-50/50",
    border: "border-violet-100/80",
    glow: "bg-violet-200/40",
    accent: "from-violet-500/80 via-violet-300/35 to-transparent",
    icon: "bg-violet-100/80 text-violet-700",
  },
  emerald: {
    surface: "from-emerald-50/90 via-white to-slate-50/50",
    border: "border-emerald-100/80",
    glow: "bg-emerald-200/40",
    accent: "from-emerald-500/80 via-emerald-300/35 to-transparent",
    icon: "bg-emerald-100/80 text-emerald-700",
  },
  amber: {
    surface: "from-amber-50/90 via-white to-slate-50/50",
    border: "border-amber-100/80",
    glow: "bg-amber-200/40",
    accent: "from-amber-500/80 via-amber-300/35 to-transparent",
    icon: "bg-amber-100/80 text-amber-700",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "blue",
  valueSize = "default",
}: StatCardProps) {
  const styles = TONE_STYLES[tone];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 shadow-[0_3px_14px_rgba(20,33,61,0.035)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(20,33,61,0.08)] sm:p-5 ${styles.border} ${styles.surface}`}
    >
      <span
        aria-hidden
        className={`absolute -right-7 -top-8 h-24 w-24 rounded-full blur-2xl ${styles.glow}`}
      />
      <span
        aria-hidden
        className={`absolute inset-x-5 top-0 h-0.5 bg-gradient-to-r ${styles.accent}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-muted">{title}</p>
          <p
            className={`mt-3 font-semibold tracking-tight text-foreground ${
              valueSize === "compact"
                ? "whitespace-nowrap text-lg leading-tight sm:text-xl"
                : "break-words text-2xl sm:text-3xl"
            }`}
          >
            {value}
          </p>
          {subtitle ? (
            <p className="mt-1 text-xs text-muted">{subtitle}</p>
          ) : null}
        </div>
        <div
          className={`rounded-xl p-2.5 transition-transform duration-200 group-hover:scale-105 ${styles.icon}`}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </div>
      </div>
    </div>
  );
}
