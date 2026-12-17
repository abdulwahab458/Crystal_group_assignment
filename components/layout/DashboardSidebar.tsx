"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  LineChart,
  Sparkles,
  LogOut,
  Menu,
  X,
  Building2,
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
      <div className="border-b border-white/10 px-5 py-6">
        <Link href={role === "MANAGER" ? "/manager" : "/employee"} className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sky-200">
            <Building2 className="h-5 w-5" aria-hidden />
          </span>
          <span>
            <span className="block text-xs font-medium uppercase tracking-[0.16em] text-sky-200/80">
              Crystal Group
            </span>
            <span className="mt-1 block text-sm font-semibold text-white">
              Performance Hub
            </span>
          </span>
        </Link>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-5">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sidebar-text/55">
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
              className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-white/12 text-white shadow-sm ring-1 ring-white/10"
                  : "text-sidebar-text hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? "text-sky-200" : "text-sidebar-text/70 group-hover:text-white"}`} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 px-1">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-200/15 text-xs font-semibold text-sky-100">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-white">{userName}</span>
            <span className="mt-0.5 block text-xs text-sidebar-text/65">{role === "MANAGER" ? "Manager account" : "Employee account"}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-text transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 bg-sidebar text-sidebar-text lg:block">
        {nav}
      </aside>

      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border/80 bg-card/95 px-4 py-3 shadow-sm backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Building2 className="h-[18px] w-[18px]" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Crystal Group</p>
            <p className="text-sm font-medium text-foreground">{userName}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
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
          <div className="absolute inset-y-0 left-0 w-[min(84vw,320px)] bg-sidebar shadow-2xl">
            {nav}
          </div>
        </div>
      ) : null}
    </>
  );
}
