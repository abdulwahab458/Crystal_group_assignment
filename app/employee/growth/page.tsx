import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { GrowthSummaryPanel } from "@/components/employee/GrowthSummaryPanel";

export default function EmployeeGrowthPage() {
  return (
    <div>
      <DashboardHeader
        title="Growth insights"
        description="Turn your review history into clear focus areas for next month."
      />
      <GrowthSummaryPanel autoLoad />
    </div>
  );
}
