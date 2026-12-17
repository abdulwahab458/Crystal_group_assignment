"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/ui/EmptyState";

type ChartPoint = {
  month: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
};

export function PerformanceChart({ data }: { data: ChartPoint[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        title="No chart data yet"
        description="Performance trends will appear here after your first monthly review is submitted."
      />
    );
  }

  return (
    <div className="h-[280px] w-full rounded-2xl border border-border/80 bg-card p-3 shadow-[0_3px_14px_rgba(20,33,61,0.035)] sm:h-80 sm:p-5">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="outputQuality"
            name="Output Quality"
            stroke="#0f4c81"
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="attendance"
            name="Attendance"
            stroke="#1f7a6c"
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls={false}
          />
          <Line
            type="monotone"
            dataKey="teamwork"
            name="Teamwork"
            stroke="#b54708"
            strokeWidth={2}
            dot={{ r: 3 }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
