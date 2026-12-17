import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/generated/prisma";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { ArrowLeft } from "lucide-react";

export const instant = false;

type Params = { params: Promise<{ employeeId: string }> };

export default async function ManagerReviewPage({ params }: Params) {
  await requirePageUser("MANAGER");
  const { employeeId } = await params;

  const employee = await prisma.user.findFirst({
    where: { id: employeeId, role: Role.EMPLOYEE },
    select: {
      id: true,
      name: true,
      email: true,
      department: true,
    },
  });

  if (!employee) notFound();

  return (
    <div>
      <DashboardHeader
        title="Create monthly review"
        description="Score Output Quality, Attendance, and Teamwork, then provide written feedback."
      />
      <div className="mb-4">
        <Link
          href={`/manager/employees/${employee.id}`}
          className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to {employee.name}
        </Link>
      </div>
      <ReviewForm employee={employee} />
    </div>
  );
}
