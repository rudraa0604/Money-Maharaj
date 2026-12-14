"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import type { ProfileRole } from "@/backend/db/supabase/types";
import { ADMIN_LABELS, type AdminLang } from "@/backend/admin/labels";
import { cn } from "@/frontend/lib/utils";
import { RealtimeLeadsListener } from "./RealtimeLeadsListener";

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export function AdminShell({
  role,
  fullName,
  children,
}: {
  role: ProfileRole;
  fullName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [lang, setLang] = useState<AdminLang>("en");
  const [mobileOpen, setMobileOpen] = useState(false);

  const t = ADMIN_LABELS[lang];

  const handleSignOut = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  // Auto sign-out after 30 minutes of idle time
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void fetch("/api/admin/logout", { method: "POST" }).finally(() => {
          router.replace("/admin/login?reason=idle");
          router.refresh();
        });
      }, IDLE_TIMEOUT_MS);
    };

    const events = ["mousedown", "keydown", "touchstart", "scroll"];
    events.forEach((evt) =>
      window.addEventListener(evt, reset, { passive: true })
    );
    reset();

    return () => {
      clearTimeout(timer);
      events.forEach((evt) => window.removeEventListener(evt, reset));
    };
  }, [router]);

  const links = [
    { href: "/admin", label: t.nav.overview, adminOnly: false },
    { href: "/admin/leads", label: t.nav.leads, adminOnly: false },
    { href: "/admin/analytics", label: t.nav.analytics, adminOnly: false },
    { href: "/admin/staff", label: t.nav.staff, adminOnly: true },
    { href: "/admin/audit", label: t.nav.audit, adminOnly: true },
  ].filter((item) => !item.adminOnly || role === "admin");

  return (
    <div className="min-h-screen bg-warm-white text-navy-soft">
      <header className="sticky top-0 z-30 border-b border-gold/25 bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="font-heading text-lg font-bold text-navy"
            >
              {t.brand}
            </Link>
            <nav className="hidden items-center gap-1 md:flex">
              {links.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-xl px-3 py-1.5 text-sm font-semibold transition-colors",
                      active
                        ? "bg-cream-alt text-navy"
                        : "text-muted-slate hover:bg-cream-alt/60 hover:text-navy"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden text-xs font-medium text-muted-slate sm:inline">
              {fullName} ({role})
            </span>

            <div className="inline-flex rounded-full border border-gold/35 bg-warm-white p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={cn(
                  "rounded-full px-2.5 py-1 cursor-pointer",
                  lang === "hi" ? "bg-btn-primary text-on-btn-primary" : "text-navy"
                )}
              >
                हिं
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={cn(
                  "rounded-full px-2.5 py-1 cursor-pointer",
                  lang === "en" ? "bg-btn-primary text-on-btn-primary" : "text-navy"
                )}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="hidden items-center gap-1.5 rounded-xl border border-gold/30 bg-warm-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-cream-alt sm:inline-flex cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.signOut}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle admin menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gold/30 md:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-gold/20 bg-surface px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-navy hover:bg-cream-alt"
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-2 flex items-center gap-2 rounded-xl border border-gold/30 px-3 py-2 text-sm font-semibold text-navy cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{t.nav.signOut}</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <RealtimeLeadsListener />
        {children}
      </main>
    </div>
  );
}
