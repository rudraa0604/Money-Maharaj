import Image from "next/image";
import { SITE_THEME } from "@/config/theme";

export function HeroVisual({ alt }: { alt: string }) {
  const isDark = SITE_THEME === "dark-fintech";

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[310px] items-center justify-center overflow-hidden rounded-full sm:max-w-[380px] lg:max-w-[420px]">
      {/* Rotating dotted orbit ring */}
      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        className="animate-orbit-slow pointer-events-none absolute inset-0 h-full w-full opacity-80"
      >
        <circle
          cx="200"
          cy="200"
          r="190"
          fill="none"
          stroke={isDark ? "#66D9A5" : "#167A33"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="1 11"
        />
      </svg>

      {/* Circular hero image framed to match active theme */}
      <div className="relative h-[90%] w-[90%] overflow-hidden rounded-full border-2 border-gold-light/70 bg-warm-white shadow-gold-soft">
        <Image
          src={isDark ? "/hero-growth-dark.webp" : "/hero-growth.webp"}
          alt={alt}
          fill
          priority
          sizes="(max-width: 640px) 279px, (max-width: 1024px) 342px, 378px"
          className="object-cover"
        />
      </div>
    </div>
  );
}
