"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { ArrowRight } from "lucide-react";
import { ENABLE_BULL_INTRO } from "@/config/theme";
import { cn } from "@/frontend/lib/utils";

const INTRO_SESSION_KEY = "mm_bull_intro_seen";
const STOP_AT_SECONDS = 2.6;

export function CinematicBullIntro() {
  const locale = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<"idle" | "playing" | "fading" | "done">("idle");

  useEffect(() => {
    if (!ENABLE_BULL_INTRO) return;

    const rafId = requestAnimationFrame(() => {
      try {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        const conn = (
          navigator as Navigator & {
            connection?: { saveData?: boolean };
          }
        ).connection;
        const saveData = Boolean(conn?.saveData);
        const seen = window.sessionStorage.getItem(INTRO_SESSION_KEY);

        if (reduced || saveData || seen) {
          setPhase("done");
          return;
        }

        setPhase("playing");
      } catch {
        setPhase("done");
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, []);

  const triggerReveal = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    setPhase((prev) => (prev === "done" || prev === "fading" ? prev : "fading"));
  };

  useEffect(() => {
    if (phase === "playing") {
      const vid = videoRef.current;
      if (vid) {
        vid.muted = true;
        vid.defaultMuted = true;
        vid.playsInline = true;
        void vid.play().catch(() => {});
      }
      // Safety fallback in case autoplay is blocked by an in-app browser
      const safetyTimer = setTimeout(triggerReveal, 4800);
      return () => clearTimeout(safetyTimer);
    }
    if (phase === "fading") {
      const fadeTimer = setTimeout(() => setPhase("done"), 620);
      return () => clearTimeout(fadeTimer);
    }
  }, [phase]);

  if (!ENABLE_BULL_INTRO || phase === "idle" || phase === "done") {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-label="Money Maharaj Intro"
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-[#06131F] transition-opacity duration-600",
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      )}
    >
      {/* Real Money Maharaj brand header */}
      <div className="pointer-events-none absolute top-4 left-4 z-20 flex items-center gap-3 rounded-2xl border border-[#66D9A5]/30 bg-[#0B1D32]/85 px-4 py-2.5 backdrop-blur-md sm:top-6 sm:left-6">
        <span className="ring-gradient-border inline-flex h-10 w-10 items-center justify-center rounded-full p-0.5">
          <Image
            src="/logo.png"
            alt="Money Maharaj"
            width={40}
            height={40}
            className="h-full w-full rounded-full bg-white object-cover"
          />
        </span>
        <div>
          <p className="font-heading text-sm font-bold text-white sm:text-base">
            {locale === "hi" ? "मनी महाराज" : "Money Maharaj"}
          </p>
          <p className="text-[11px] font-semibold text-[#66D9A5]">
            Invest | Grow | Prosper
          </p>
        </div>
      </div>

      {/* Ambient emerald glow + center brand fallback while mobile video buffers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(32,168,117,0.22),transparent_60%)]"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="ring-gradient-border inline-flex h-16 w-16 items-center justify-center rounded-full p-0.5 shadow-lg">
            <Image
              src="/logo.png"
              alt=""
              width={64}
              height={64}
              className="h-full w-full rounded-full bg-white object-cover"
            />
          </span>
          <p className="font-heading text-lg font-bold text-white">
            {locale === "hi" ? "मनी महाराज" : "Money Maharaj"}
          </p>
        </div>
      </div>

      {/* Trimmed bull running sequence: centered crop, auto-reveals at 2.6s */}
      <div className="relative h-full w-full overflow-hidden">
        <video
          ref={videoRef}
          src="/bull-intro.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime >= STOP_AT_SECONDS) {
              triggerReveal();
            }
          }}
          onEnded={triggerReveal}
          onError={triggerReveal}
          className="h-full w-full scale-[1.12] object-cover object-center"
        />
      </div>

      {/* Subtle corner vignette & Skip button neatly masking bottom-right watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1D32] via-[#0B1D32]/65 to-transparent"
      />
      <button
        type="button"
        onClick={triggerReveal}
        className="fixed right-4 bottom-4 z-30 inline-flex items-center gap-2 rounded-full border border-[#66D9A5]/50 bg-[#0B1D32]/95 px-5 py-2.5 text-sm font-semibold text-white shadow-xl backdrop-blur-md transition-colors hover:bg-[#20A875] hover:text-[#0B1D32] cursor-pointer sm:right-6 sm:bottom-6"
      >
        <span>{locale === "hi" ? "आगे बढ़ें" : "Enter Site"}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
