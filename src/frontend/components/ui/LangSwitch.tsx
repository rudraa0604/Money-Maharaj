"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/config/site";
import { cn } from "@/frontend/lib/utils";

export function LangSwitch({ className }: { className?: string }) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("nav");

  const switchTo = (nextLocale: Locale) => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <div
      role="group"
      aria-label={t("switchLanguage")}
      className={cn(
        "inline-flex items-center rounded-full border border-gold/40 bg-surface p-0.5 shadow-sm",
        className
      )}
    >
      <button
        type="button"
        onClick={() => switchTo("hi")}
        aria-pressed={locale === "hi"}
        className={cn(
          "rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
          locale === "hi"
            ? "bg-btn-primary text-on-btn-primary"
            : "text-navy hover:bg-cream-alt"
        )}
      >
        हिं
      </button>
      <button
        type="button"
        onClick={() => switchTo("en")}
        aria-pressed={locale === "en"}
        className={cn(
          "rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
          locale === "en"
            ? "bg-btn-primary text-on-btn-primary"
            : "text-navy hover:bg-cream-alt"
        )}
      >
        EN
      </button>
    </div>
  );
}
