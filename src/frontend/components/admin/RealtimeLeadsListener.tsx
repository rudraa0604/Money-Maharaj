"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BellRing } from "lucide-react";
import { createBrowserSupabaseClient } from "@/frontend/lib/supabase-browser";

interface LiveLeadAlert {
  id: string;
  service: string;
  name: string | null;
}

function playGentleChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Audio playback may be blocked prior to user interaction.
  }
}

export function RealtimeLeadsListener() {
  const [latest, setLatest] = useState<LiveLeadAlert | null>(null);

  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }

    const supabase = createBrowserSupabaseClient();
    const channel = supabase
      .channel("admin-leads-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "leads" },
        (payload) => {
          const record = payload.new as {
            id?: string;
            service?: string;
            name?: string | null;
          };
          if (!record.id) return;

          setLatest({
            id: record.id,
            service: record.service ?? "other",
            name: record.name ?? null,
          });
          playGentleChime();

          if (
            typeof Notification !== "undefined" &&
            Notification.permission === "granted"
          ) {
            new Notification("Money Maharaj: New Lead", {
              body: `${record.name ?? "Customer"} (${record.service ?? ""})`,
            });
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  if (!latest) return null;

  return (
    <div
      role="status"
      className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green/40 bg-green-light px-4 py-3 text-sm text-navy shadow-sm"
    >
      <div className="flex items-center gap-2.5">
        <BellRing className="h-4 w-4 text-green" aria-hidden="true" />
        <span className="font-semibold">
          New WhatsApp lead arrived: {latest.name ?? "Customer"} ({latest.service})
        </span>
      </div>
      <Link
        href={`/admin/leads/${latest.id}`}
        className="rounded-xl bg-green px-3 py-1.5 text-xs font-semibold text-on-green hover:bg-green/90"
      >
        Open Lead
      </Link>
    </div>
  );
}
