"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Home, Info, LayoutGrid, PhoneCall } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LangSwitch } from "./LangSwitch";
import { EnquiryButton } from "./EnquiryButton";
import { ScrollProgressBar } from "./ScrollProgressBar";
import { cn } from "@/frontend/lib/utils";

function NotchCorner({ side }: { side: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={cn(
        "pointer-events-none absolute top-0 h-5 w-5",
        side === "left" ? "-left-[19px]" : "-right-[19px]"
      )}
    >
      <path
        d={
          side === "left"
            ? "M 0 0 L 20 0 L 20 20 C 20 9 11 0 0 0 Z"
            : "M 20 0 L 0 0 L 0 20 C 0 9 9 0 20 0 Z"
        }
        className="fill-surface"
      />
      <path
        d={
          side === "left"
            ? "M 0 0.75 C 11 0.75 19.25 9 19.25 20"
            : "M 20 0.75 C 9 0.75 0.75 9 0.75 20"
        }
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        className="text-gold/40"
      />
    </svg>
  );
}

function useSlidingNotchPill(
  navRef: React.RefObject<HTMLElement | null>,
  pillRef: React.RefObject<HTMLSpanElement | null>,
  pathname: string
) {
  useEffect(() => {
    const nav = navRef.current;
    const pill = pillRef.current;
    if (!nav || !pill) return;

    const syncPill = () => {
      const activeEl = nav.querySelector<HTMLElement>(
        '[data-notch-active="true"]'
      );
      if (!activeEl) {
        pill.style.opacity = "0";
        return;
      }
      pill.style.width = `${activeEl.offsetWidth}px`;
      pill.style.height = `${activeEl.offsetHeight}px`;
      pill.style.transform = `translate3d(${activeEl.offsetLeft}px, ${activeEl.offsetTop}px, 0)`;
      pill.style.opacity = "1";
      nav.dataset.notchReady = "true";
    };

    syncPill();
    window.addEventListener("resize", syncPill, { passive: true });
    return () => window.removeEventListener("resize", syncPill);
  }, [navRef, pillRef, pathname]);
}

export function Header() {
  const tNav = useTranslations("nav");
  const tBrand = useTranslations("brand");
  const pathname = usePathname();
  const desktopNavRef = useRef<HTMLElement>(null);
  const desktopPillRef = useRef<HTMLSpanElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const mobilePillRef = useRef<HTMLSpanElement>(null);

  useSlidingNotchPill(desktopNavRef, desktopPillRef, pathname);
  useSlidingNotchPill(mobileNavRef, mobilePillRef, pathname);

  const navItems = [
    { href: "/", label: tNav("home"), icon: Home },
    { href: "/services", label: tNav("services"), icon: LayoutGrid },
    { href: "/about", label: tNav("about"), icon: Info },
    { href: "/contact", label: tNav("contact"), icon: PhoneCall },
  ] as const;

  const isRouteActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 overflow-x-clip border-b border-gold/25 bg-warm-white/90 backdrop-blur-md">
      {/* Top hairline rail that seamlessly connects the inverted-corner notch dock */}
      <div
        aria-hidden="true"
        className="hidden h-1.5 w-full bg-surface lg:block"
      />

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6 lg:h-[70px]">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <span className="ring-gradient-border relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full p-0.5 shadow-sm sm:h-11 sm:w-11">
            <Image
              src="/logo.png"
              alt={tBrand("name")}
              width={44}
              height={44}
              priority
              className="h-full w-full rounded-full bg-white object-cover"
            />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-heading text-sm font-bold text-navy sm:text-lg">
              {tBrand("name")}
            </span>
            <span className="hidden truncate text-[11px] font-medium text-gold sm:block">
              {tBrand("tagline")}
            </span>
          </span>
        </Link>

        {/* Desktop Top-Center Notch Dock (Dynamic Island with inverted shoulders + sliding pill) */}
        <div className="hidden lg:flex lg:self-start">
          <div className="relative rounded-b-3xl border-x border-b border-gold/40 bg-surface px-2.5 pb-2 pt-1.5 shadow-[0_12px_28px_-10px_rgba(32,168,117,0.32)]">
            <NotchCorner side="left" />
            <NotchCorner side="right" />
            <nav
              ref={desktopNavRef}
              aria-label="Primary"
              className="notch-nav relative flex items-center gap-1"
            >
              <span
                ref={desktopPillRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 rounded-2xl bg-green shadow-[0_2px_12px_rgba(32,168,117,0.42)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              />
              {navItems.map((item) => {
                const active = isRouteActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-notch-active={active ? "true" : undefined}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-2xl px-4 py-2 text-sm font-semibold transition-colors duration-200",
                      active
                        ? "bg-green text-on-green shadow-[0_2px_12px_rgba(32,168,117,0.42)]"
                        : "text-navy-soft hover:bg-warm-white/75 hover:text-navy"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LangSwitch />
          <EnquiryButton
            size="sm"
            label={tNav("enquiryShort")}
            className="min-h-9 px-3 py-1.5 text-xs sm:min-h-10 sm:px-4 sm:text-sm"
          />
        </div>
      </div>

      {/* Mobile & Tablet Top-Center Notch Dock bar */}
      <div className="flex justify-center border-t border-gold/25 bg-warm-white/60 px-2 pb-1.5 lg:hidden">
        <div className="relative max-w-full rounded-b-2xl border-x border-b border-gold/40 bg-surface px-1.5 pb-1.5 pt-1 shadow-[0_10px_24px_-10px_rgba(32,168,117,0.28)] sm:rounded-b-3xl sm:px-2.5 sm:pb-2 sm:pt-1.5">
          <NotchCorner side="left" />
          <NotchCorner side="right" />
          <nav
            ref={mobileNavRef}
            aria-label="Mobile"
            className="notch-nav relative grid grid-cols-4 items-center gap-1 sm:flex sm:gap-1.5"
          >
            <span
              ref={mobilePillRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 left-0 rounded-xl bg-green shadow-[0_2px_10px_rgba(32,168,117,0.38)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:rounded-2xl"
            />
            {navItems.map((item) => {
              const active = isRouteActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-notch-active={active ? "true" : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative z-10 flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-[10px] font-semibold leading-tight transition-colors duration-200 sm:flex-row sm:gap-1.5 sm:rounded-2xl sm:px-3.5 sm:py-1.5 sm:text-sm",
                    active
                      ? "bg-green text-on-green shadow-[0_2px_10px_rgba(32,168,117,0.38)]"
                      : "text-navy-soft hover:bg-warm-white/75 hover:text-navy"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                  <span className="max-w-[74px] truncate sm:max-w-none">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <ScrollProgressBar />
    </header>
  );
}
