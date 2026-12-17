import { DashboardSidebar } from "@/components/layout/DashboardSidebar";

type DashboardShellProps = {
  role: "MANAGER" | "EMPLOYEE";
  userName: string;
  children: React.ReactNode;
};

export function DashboardShell({
  role,
  userName,
  children,
}: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-background lg:flex">
      <DashboardSidebar role={role} userName={userName} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
