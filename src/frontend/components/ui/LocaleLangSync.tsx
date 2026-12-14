"use client";

import { useEffect } from "react";

export function LocaleLangSync({ locale }: { locale: string }) {
  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem("mm_locale", locale);
    } catch {
      // Ignore storage errors in private browsing modes.
    }
  }, [locale]);

  return null;
}
