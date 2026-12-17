import { DashboardShell } from "@/components/layout/DashboardShell";
import { requirePageUser } from "@/lib/auth/current-user";

export const instant = false;

export default async function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageUser("EMPLOYEE");

  return (
    <DashboardShell role="EMPLOYEE" userName={user.name}>
      {children}
    </DashboardShell>
  );
}
