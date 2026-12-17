"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  LineChart,
  Sparkles,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
};

const MANAGER_NAV: NavItem[] = [
  { href: "/manager", label: "Overview", icon: LayoutDashboard },
  { href: "/manager/employees", label: "Employees", icon: Users },
  { href: "/manager/reviews", label: "Reviews", icon: ClipboardList },
];

const EMPLOYEE_NAV: NavItem[] = [
  { href: "/employee", label: "Overview", icon: LayoutDashboard },
  { href: "/employee/history", label: "Performance History", icon: LineChart },
  { href: "/employee/growth", label: "Growth Insights", icon: Sparkles },
];

type DashboardSidebarProps = {
  role: "MANAGER" | "EMPLOYEE";
  userName: string;
};

export function DashboardSidebar({ role, userName }: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const items = role === "MANAGER" ? MANAGER_NAV : EMPLOYEE_NAV;
  const initials = userName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const nav = (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-5 py-5">
        <Link
          href={role === "MANAGER" ? "/manager" : "/employee"}
          className="flex w-full items-center justify-center gap-3 rounded-xl py-1"
        >
          <Image
            src="/logo.jpg"
            alt="Crystal Group logo"
            width={44}
            height={44}
            className="h-11 w-11 rounded-lg bg-white object-contain p-0.5"
          />
          <span className="text-xs font-bold uppercase leading-tight tracking-[0.14em] text-white">
            <span className="block">CRYSTAL</span>
            <span className="block">GROUP</span>
          </span>
        </Link>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-6">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-text/55">
          Workspace
        </p>
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/manager" &&
              item.href !== "/employee" &&
              pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-sky-200/[0.09] text-white"
                  : "text-sidebar-text hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              {active ? (
                <span
                  aria-hidden
                  className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-sky-300"
                />
              ) : null}
              <Icon
                className={`h-[18px] w-[18px] shrink-0 ${
                  active
                    ? "text-sky-200"
                    : "text-sidebar-text/70 group-hover:text-white"
                }`}
                aria-hidden
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 px-4 py-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-200/15 text-xs font-semibold text-sky-100">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-white">{userName}</span>
            <span className="mt-0.5 block text-xs text-sidebar-text/65">
              {role === "MANAGER" ? "Manager account" : "Employee account"}
            </span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl bg-white/[0.06] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
        >
          <LogOut className="h-[18px] w-[18px] text-sky-200" aria-hidden />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Primary sidebar"
        className="sticky top-0 hidden h-screen w-[272px] shrink-0 bg-sidebar text-sidebar-text lg:block"
      >
        {nav}
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border/80 bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="absolute left-1/2 flex -translate-x-1/2 items-center gap-3">
          <Image
            src="/logo.jpg"
            alt="Crystal Group logo"
            width={40}
            height={40}
            className="h-10 w-10 rounded-lg bg-white object-contain p-0.5"
          />
          <p className="text-xs font-bold uppercase leading-tight tracking-[0.12em] text-foreground">
            <span className="block">CRYSTAL</span>
            <span className="block">GROUP</span>
          </p>
        </div>
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((v) => !v)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-white text-foreground transition hover:bg-slate-50"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 cursor-default bg-slate-950/45 backdrop-blur-[2px]"
            aria-label="Close menu overlay"
            onClick={() => setOpen(false)}
          />
          <div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute inset-y-0 left-0 w-[min(84vw,320px)] bg-sidebar shadow-2xl"
          >
            {nav}
          </div>
        </div>
      ) : null}
    </>
  );
}
