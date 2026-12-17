import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  CircleCheck,
  ClipboardCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { getSession } from "@/lib/auth/session";

export const instant = false;

export default async function HomePage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === "MANAGER" ? "/manager" : "/employee");
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="relative flex flex-1 flex-col overflow-hidden bg-[#14213d]">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 14% 12%, #16806e 0%, transparent 35%), radial-gradient(circle at 88% 8%, #5274c2 0%, transparent 32%)",
          }}
        />
        <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <section>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-xs font-medium text-sky-100">
              <CircleCheck className="h-4 w-4 text-emerald-300" aria-hidden />
              People-first performance management
            </div>
            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-sky-200/90">
              Crystal Group
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Better feedback.
              <span className="block text-sky-200">Stronger teams.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-200 sm:text-lg">
              A thoughtful space for managers to recognize progress and for employees to turn every review into a next step.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#14213d] shadow-lg shadow-slate-950/15 transition hover:-translate-y-0.5 hover:bg-sky-50"
            >
              Sign in to your workspace
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-300">
              <span className="inline-flex items-center gap-2"><ClipboardCheck className="h-4 w-4 text-sky-200" aria-hidden /> Monthly reviews</span>
              <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-sky-200" aria-hidden /> Helpful AI insights</span>
            </div>
          </section>

          <section aria-label="Performance workspace features" className="grid gap-4 sm:grid-cols-2">
            <FeatureCard icon={UsersRound} title="People in focus" description="Keep every team member's progress visible." />
            <FeatureCard icon={BarChart3} title="Progress over time" description="See the patterns behind monthly scores." />
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-sm sm:col-span-2 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">A clearer review rhythm</p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">Consistent feedback helps good work grow into great work.</p>
                </div>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-300/15 text-emerald-200">
                  <ClipboardCheck className="h-5 w-5" aria-hidden />
                </span>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-2">
                {["Quality", "Attendance", "Teamwork"].map((item) => (
                  <div key={item} className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-3 text-center text-xs font-medium text-slate-200 sm:px-3">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof UsersRound;
  title: string;
  description: string;
}) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-sm">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-200/15 text-sky-100">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <h2 className="mt-5 text-sm font-semibold text-white">{title}</h2>
      <p className="mt-1.5 text-sm leading-6 text-slate-300">{description}</p>
    </article>
  );
}
