"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import type { Locale } from "@/config/site";
import { trackClientEvent } from "@/frontend/lib/track-client";

export function PageViewTracker() {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const lastTrackedRef = useRef<string | null>(null);

  useEffect(() => {
    const fullPath = `/${locale}${pathname === "/" ? "" : pathname}`;
    if (lastTrackedRef.current === fullPath) return;
    lastTrackedRef.current = fullPath;

    trackClientEvent({
      type: "page_view",
      path: fullPath.slice(0, 200),
      locale,
    });
  }, [locale, pathname]);

  return null;
}
