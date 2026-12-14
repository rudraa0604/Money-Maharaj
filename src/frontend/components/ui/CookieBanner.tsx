"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const CONSENT_KEY = "mm_cookie_consent";

export function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      try {
        const stored = window.localStorage.getItem(CONSENT_KEY);
        if (!stored) {
          setVisible(true);
        }
      } catch {
        setVisible(true);
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  const accept = () => {
    try {
      window.localStorage.setItem(CONSENT_KEY, "accepted");
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label={t("title")}
      className="border-t border-gold/25 bg-surface px-4 py-3.5 sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-navy-soft sm:text-sm">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-green"
            aria-hidden="true"
          />
          <p>
            {t("message")}{" "}
            <Link
              href="/privacy"
              className="font-semibold text-navy underline hover:text-gold"
            >
              {t("learnMore")}
            </Link>
          </p>
        </div>

        <button
          type="button"
          onClick={accept}
          className="self-start shrink-0 rounded-xl bg-btn-primary px-4 py-2 text-xs font-semibold text-on-btn-primary transition-colors hover:opacity-90 sm:self-auto cursor-pointer"
        >
          {t("accept")}
        </button>
      </div>
    </aside>
  );
}
