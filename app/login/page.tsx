"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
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
    <main className="login-main grid h-dvh grid-rows-[26svh_minmax(0,1fr)] overflow-hidden bg-[#f5f7fb] lg:grid-cols-2 lg:grid-rows-1">
      <section
        aria-label="Crystal Group"
        className="relative flex min-h-0 items-end overflow-hidden bg-slate-950 text-white lg:h-full"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(10, 20, 40, 0.3) 0%, rgba(10, 20, 40, 0.58) 48%, rgba(10, 20, 40, 0.84) 100%), url('/background.png')",
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="relative z-10 w-full px-6 pb-4 pt-3 sm:px-10 sm:pb-7 sm:pt-6 lg:px-12 lg:pb-14 xl:px-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-200 sm:text-sm">
            Crystal Group
          </p>
          <h1 className="mt-2 max-w-2xl text-2xl font-semibold leading-tight tracking-tight sm:mt-3 sm:text-4xl lg:text-5xl">
            People grow when progress is seen.
          </h1>
          <p className="login-hero-description mt-2 max-w-xl text-xs leading-5 text-slate-100 sm:mt-4 sm:text-base sm:leading-7">
            A thoughtful space for meaningful feedback, steady progress, and
            stronger teams.
          </p>
          <ul className="mt-5 hidden flex-wrap gap-x-6 gap-y-3 text-sm text-slate-100 lg:flex">
            <li className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden />
              Clear monthly reviews
            </li>
            <li className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden />
              Secure team workspace
            </li>
          </ul>
        </div>
      </section>

      <section className="login-form-panel relative flex min-h-0 items-center justify-center overflow-hidden px-6 py-5 sm:px-10 lg:px-12 lg:py-10 xl:px-16">
        <div className="login-content w-full max-w-[440px]">
          <div>
            <p className="text-sm font-semibold text-primary">Your workspace</p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Welcome back
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
              Sign in with your work account to continue.
            </p>
          </div>

          <form onSubmit={onSubmit} className="login-form mt-6 space-y-4 sm:mt-7 sm:space-y-5">
            <div>
              <label
                htmlFor="email"
                className="text-sm font-semibold text-foreground"
              >
                Work email
              </label>
              <div className="relative mt-2">
                <Mail
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
                  aria-hidden
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                  className="h-12 w-full rounded-xl border border-border bg-white pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10 sm:text-base"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="text-sm font-semibold text-foreground"
              >
                Password
              </label>
              <div className="relative mt-2">
                <LockKeyhole
                  className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted"
                  aria-hidden
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-xl border border-border bg-white pl-11 pr-12 text-sm text-foreground outline-none transition hover:border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10 sm:text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-slate-100 hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" aria-hidden />
                  ) : (
                    <Eye className="h-5 w-5" aria-hidden />
                  )}
                </button>
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-danger"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading ? <ArrowRight className="h-5 w-5" aria-hidden /> : null}
            </button>
          </form>

          <div className="login-demo mt-6 border-t border-border pt-4 text-xs leading-5 text-muted sm:text-sm">
            <p className="font-semibold text-foreground">Demo access</p>
            <p className="mt-1">
              Manager: manager@crystal.com / manager123
            </p>
            <p>Employee: employee1@crystal.com / employee123</p>
          </div>
        </div>
      </section>
    </main>
  );
}
