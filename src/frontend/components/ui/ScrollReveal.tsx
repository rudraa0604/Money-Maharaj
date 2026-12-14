"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/frontend/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export function ScrollReveal({
  children,
  className,
  staggerSelector,
}: {
  children: React.ReactNode;
  className?: string;
  staggerSelector?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const targets = staggerSelector
        ? el.querySelectorAll(staggerSelector)
        : [el];

      if (targets.length === 0) return;

      gsap.from(targets, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: staggerSelector ? 0.08 : 0,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [staggerSelector]);

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}
