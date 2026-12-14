"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/frontend/lib/utils";

export interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * Interactive card wrapper inspired by React Bits SpotlightCard.
 * Uses direct CSS custom properties on the container so pointer movement
 * produces zero React re-renders and degrades gracefully on touch/reduced motion.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = "rgba(102, 217, 165, 0.14)",
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      style={{ ["--spot-color" as string]: spotlightColor }}
      className={cn(
        "group/spot relative overflow-hidden rounded-3xl transition-colors duration-300",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100 motion-reduce:hidden"
        style={{
          background:
            "radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spot-color), transparent 65%)",
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
