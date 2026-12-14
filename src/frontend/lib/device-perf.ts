"use client";

import { useEffect, useState } from "react";

export type PerformanceTier = "high" | "medium" | "low";

export interface DevicePerfProfile {
  tier: PerformanceTier;
  reducedMotion: boolean;
  maxDpr: number;
  enableParticles: boolean;
  enableBloom: boolean;
  webglSupported: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function useDevicePerf(): DevicePerfProfile {
  const [profile, setProfile] = useState<DevicePerfProfile>({
    tier: "medium",
    reducedMotion: false,
    maxDpr: 1.5,
    enableParticles: false,
    enableBloom: false,
    webglSupported: true,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const compute = (): DevicePerfProfile => {
      const reducedMotion = mediaQuery.matches;
      const cores = navigator.hardwareConcurrency ?? 4;
      const memory =
        (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
      const width = window.innerWidth;
      const webglSupported = detectWebGL();

      if (!webglSupported || reducedMotion || cores <= 2 || memory <= 2) {
        return {
          tier: "low",
          reducedMotion,
          maxDpr: 1,
          enableParticles: false,
          enableBloom: false,
          webglSupported,
        };
      }

      if (width < 640 || cores <= 4 || memory <= 4) {
        return {
          tier: "medium",
          reducedMotion: false,
          maxDpr: 1.25,
          enableParticles: true,
          enableBloom: false,
          webglSupported: true,
        };
      }

      return {
        tier: "high",
        reducedMotion: false,
        maxDpr: 1.5,
        enableParticles: true,
        enableBloom: true,
        webglSupported: true,
      };
    };

    const update = () => setProfile(compute());
    const rafId = requestAnimationFrame(update);

    mediaQuery.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(rafId);
      mediaQuery.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return profile;
}
