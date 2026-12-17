import { EmptyState } from "@/components/ui/EmptyState";
import { ReviewTimelineCard } from "@/components/employee/ReviewTimelineCard";

type TimelineItem = {
  id: string;
  monthLabel: string;
  createdAt: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  averageScore: number;
  comment: string;
  manager?: { name: string } | null;
};

export function ReviewTimeline({ items }: { items: TimelineItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="No performance reviews yet"
        description="Your monthly performance history will appear here once your manager submits your first review."
      />
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <ReviewTimelineCard
          key={item.id}
          item={item}
          isLatest={index === 0}
        />
      ))}
    </div>
  );
}
