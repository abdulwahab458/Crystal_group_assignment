import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePageUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/db";
import { Role } from "@/lib/generated/prisma";
import { getEmployeeReviews } from "@/lib/services/reviews";
import { formatReviewMonth } from "@/lib/utils/dates";
import { overallFromScores } from "@/lib/utils/scores";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { ArrowLeft, ArrowRight, CalendarDays } from "lucide-react";

export const instant = false;

type Params = { params: Promise<{ employeeId: string }> };

export default async function ManagerEmployeeDetailPage({ params }: Params) {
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

  const reviews = await getEmployeeReviews(employee.id);

  return (
    <div>
      <DashboardHeader
        title={employee.name}
        description={`${employee.email}, ${employee.department ?? "No department"}`}
        actions={
          <Link
            href={`/manager/employees/${employee.id}/review`}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover sm:w-auto"
          >
            Review Employee
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        }
      />

      <div className="mb-4">
        <Link
          href="/manager/employees"
          className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to employees
        </Link>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted">
          No previous reviews for this employee yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const average = overallFromScores(
              review.outputQuality,
              review.attendance,
              review.teamwork
            );
            return (
              <article
                key={review.id}
                className="rounded-2xl border border-border/80 bg-card p-4 shadow-[0_3px_14px_rgba(20,33,61,0.035)] sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      {formatReviewMonth(review.reviewMonth)}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                      Submitted{" "}
                      {new Date(review.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <p className="text-2xl font-semibold">{average.toFixed(1)}</p>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3 sm:gap-3">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 sm:block sm:text-center">
                    <p className="text-xs text-muted">Output Quality</p>
                    <p className="mt-1 font-semibold">{review.outputQuality}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 sm:block sm:text-center">
                    <p className="text-xs text-muted">Attendance</p>
                    <p className="mt-1 font-semibold">{review.attendance}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 sm:block sm:text-center">
                    <p className="text-xs text-muted">Teamwork</p>
                    <p className="mt-1 font-semibold">{review.teamwork}</p>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {review.comment}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
