"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json();

      if (!response.ok || !payload.success) {
        setError(payload.error ?? "Login failed");
        return;
      }

      const role = payload.data.role as "MANAGER" | "EMPLOYEE";
      router.push(role === "MANAGER" ? "/manager" : "/employee");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-[#14213d] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(21,128,109,0.45),transparent_38%),radial-gradient(circle_at_90%_10%,rgba(81,112,191,0.32),transparent_35%)]" />
        <Link href="/" className="relative inline-flex items-center gap-3 text-sm font-semibold">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sky-200"><Building2 className="h-5 w-5" aria-hidden /></span>
          Crystal Group
        </Link>
        <div className="relative max-w-xl py-12">
          <p className="text-sm font-medium text-sky-200">Your performance workspace</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Make every conversation count.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">Bring monthly feedback, measurable progress, and meaningful growth into one welcoming space.</p>
          <ul className="mt-8 space-y-4 text-sm text-slate-200">
            <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-300" aria-hidden /> Clear, consistent review conversations</li>
            <li className="flex items-center gap-3"><CheckCircle2 className="h-5 w-5 text-emerald-300" aria-hidden /> Growth insights grounded in review history</li>
            <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-emerald-300" aria-hidden /> Role-based access to your workspace</li>
          </ul>
        </div>
        <p className="relative text-xs text-slate-400">Crystal Group Performance Reviews</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-8">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary lg:hidden">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Home
        </Link>
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-[0_12px_42px_rgba(20,33,61,0.08)] sm:p-9">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary lg:hidden">
          <Building2 className="h-6 w-6" aria-hidden />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Crystal Group</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Sign in to continue to your performance workspace.
        </p>

        <form onSubmit={onSubmit} className="mt-7 space-y-5">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-foreground">
              Email
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="h-12 w-full rounded-xl border border-border bg-white pl-11 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Password
            </label>
            <div className="relative mt-2">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 w-full rounded-xl border border-border bg-white pl-11 pr-12 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-slate-100 hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-[18px] w-[18px]" aria-hidden /> : <Eye className="h-[18px] w-[18px]" aria-hidden />}
              </button>
            </div>
          </div>

          {error ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-danger">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading ? <ArrowRight className="h-4 w-4" aria-hidden /> : null}
          </button>
        </form>

        <div className="mt-7 rounded-xl border border-border/80 bg-slate-50/80 px-4 py-4 text-xs leading-5 text-muted">
          <p className="font-semibold text-foreground">Demo accounts</p>
          <p className="mt-2"><span className="font-medium text-foreground">Manager:</span> manager@crystal.com / manager123</p>
          <p><span className="font-medium text-foreground">Employee:</span> employee1@crystal.com / employee123</p>
        </div>
      </div>
      </div>
      </section>
    </main>
  );
}
