"use client";

import { SCORE_LABELS } from "@/lib/utils/scores";

type ScoreSelectorProps = {
  label: string;
  value: number | null;
  onChange: (value: number) => void;
  disabled?: boolean;
};

export function ScoreSelector({
  label,
  value,
  onChange,
  disabled,
}: ScoreSelectorProps) {
  return (
    <fieldset disabled={disabled} className="space-y-2">
      <legend className="text-sm font-medium text-foreground">{label}</legend>
      <div className="grid max-w-md grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((score) => {
          const selected = value === score;
          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange(score)}
              aria-pressed={selected}
              className={`min-h-12 rounded-xl border text-sm font-semibold transition focus-visible:outline-offset-2 ${
                selected
                  ? "border-primary bg-primary text-white shadow-sm shadow-primary/20"
                  : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-primary/[0.03]"
              }`}
            >
              {score}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-muted">
        {value ? `${value}: ${SCORE_LABELS[value]}` : "Choose a score from 1 to 5"}
      </p>
    </fieldset>
  );
}

export function ScoreLegend() {
  return (
    <div className="rounded-xl border border-border/80 bg-slate-50/80 px-4 py-3.5 text-xs leading-5 text-muted">
      <p className="font-semibold text-foreground">Score guide</p>
      <p className="mt-1">
        1 = Poor, 2 = Below expectations, 3 = Meets expectations, 4 = Above expectations, 5 = Excellent
      </p>
    </div>
  );
}
