"use client";

import type { Locale } from "@/config/site";

export interface TrackEventInput {
  type: "page_view" | "whatsapp_click";
  path: string;
  service?: string;
  locale: Locale;
}

/**
 * Sends a lightweight cookie-free analytics beacon to /api/track.
 * Never throws or blocks navigation if offline or endpoint is unavailable.
 */
export function trackClientEvent(payload: TrackEventInput): void {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/track", blob);
      return;
    }
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt user navigation.
  }
}
