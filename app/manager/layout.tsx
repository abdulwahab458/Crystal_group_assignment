import { DashboardShell } from "@/components/layout/DashboardShell";
import { requirePageUser } from "@/lib/auth/current-user";

export const instant = false;

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requirePageUser("MANAGER");

  return (
    <DashboardShell role="MANAGER" userName={user.name}>
      {children}
    </DashboardShell>
  );
}
