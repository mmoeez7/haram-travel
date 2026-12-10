"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ChevronRight,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Package,
  ShieldCheck,
  Star,
  Tags,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { AdminAsyncButton } from "@/components/admin/AdminAsyncButton";
import { AdminConfirmProvider } from "@/components/admin/AdminConfirmDialog";
import { canAccessSettings, canViewInquiries } from "@/lib/admin-roles";

type AdminShellProps = {
  user: { name?: string | null; email?: string | null; role?: string | null };
  children: ReactNode;
};

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, match: "exact" as const },
  { label: "Home Page", href: "/admin/home", icon: Home, match: "prefix" as const },
  { label: "Categories", href: "/admin/categories", icon: Tags, match: "prefix" as const },
  { label: "Hotels", href: "/admin/hotels", icon: Building2, match: "prefix" as const },
  { label: "Packages", href: "/admin/packages", icon: Package, match: "prefix" as const },
  {
    label: "Inquiries",
    href: "/admin/inquiries",
    icon: MessageSquare,
    match: "prefix" as const,
    requiresInquiries: true,
  },
  { label: "Blogs", href: "/admin/blogs", icon: Newspaper, match: "prefix" as const },
  { label: "Reviews", href: "/admin/reviews", icon: Star, match: "prefix" as const },
];

function isActive(pathname: string, href: string, match: "exact" | "prefix") {
  if (match === "exact") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const showInquiries = canViewInquiries(user.role);
  const showSettings = canAccessSettings(user.role);
  const visibleNav = navItems.filter(
    (item) => !("requiresInquiries" in item && item.requiresInquiries) || showInquiries
  );

  async function handleLogout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  const navLinks = (
    <>
      {visibleNav.map((item, index) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href, item.match);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`admin-enter admin-enter-delay-${index + 1} flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
              active
                ? "border border-gold/40 bg-gold/15 text-charcoal"
                : "border border-transparent text-ink/80 hover:border-border hover:bg-cream"
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                active ? "bg-gold/25 text-gold-dark" : "bg-cream text-muted"
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span className="font-medium">{item.label}</span>
          </Link>
        );
      })}
    </>
  );

  const profileBlock = showSettings ? (
    <Link
      href="/admin/account"
      onClick={() => setMobileOpen(false)}
      className="flex cursor-pointer items-center gap-2 rounded-xl px-1 py-0.5 transition hover:bg-cream"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-charcoal">
          {user.name ?? "Admin"}
        </p>
        <p className="truncate text-xs text-muted">{user.email}</p>
      </div>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
    </Link>
  ) : (
    <div className="px-1 py-0.5">
      <p className="truncate text-sm font-semibold text-charcoal">
        {user.name ?? "Admin"}
      </p>
      <p className="truncate text-xs text-muted">{user.email}</p>
    </div>
  );

  const logoutCard = (
    <div className="admin-enter admin-enter-delay-5 rounded-2xl border border-border bg-white p-3">
      {profileBlock}
      <AdminAsyncButton
        onClick={handleLogout}
        pendingLabel="Signing out…"
        idleIcon={<LogOut className="h-3.5 w-3.5" />}
        className="mt-3 inline-flex w-full cursor-pointer items-center justify-center rounded-xl border border-border px-3 py-2 text-xs font-semibold text-ink hover:border-gold hover:bg-cream disabled:cursor-not-allowed disabled:opacity-80"
      >
        Sign out
      </AdminAsyncButton>
    </div>
  );

  return (
    <AdminConfirmProvider>
    <div className="h-dvh overflow-hidden bg-cream text-ink">
      <div className="relative flex h-full overflow-hidden">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />
          <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-forest/5 blur-3xl" />
        </div>

        <aside className="admin-slide-in relative z-20 hidden h-full w-64 shrink-0 flex-col border-r border-border bg-ivory/95 px-4 py-6 backdrop-blur lg:flex">
          <div className="admin-enter shrink-0">
            <Link href="/admin" className="block">
              <Image
                src="/images/haram-travel-logo.png"
                alt="Haram Travel"
                width={200}
                height={58}
                className="h-11 w-auto object-contain"
                priority
              />
            </Link>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-dark">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Workspace
            </div>
          </div>
          <nav className="mt-8 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto">
            {navLinks}
          </nav>
          <div className="mt-4 shrink-0">{logoutCard}</div>
        </aside>

        <div className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="flex shrink-0 items-center justify-between border-b border-border bg-ivory/90 px-4 py-3 backdrop-blur lg:hidden">
            <Link href="/admin" className="block">
              <Image
                src="/images/haram-travel-logo.png"
                alt="Haram Travel"
                width={160}
                height={46}
                className="h-8 w-auto object-contain"
                priority
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="cursor-pointer rounded-lg border border-border bg-white p-2"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </header>

          {mobileOpen ? (
            <div className="shrink-0 border-b border-border bg-ivory px-4 py-4 lg:hidden">
              <nav className="flex flex-col gap-1.5">{navLinks}</nav>
              <div className="mt-4">{logoutCard}</div>
            </div>
          ) : null}

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
    </AdminConfirmProvider>
  );
}
