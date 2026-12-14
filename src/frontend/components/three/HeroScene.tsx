"use client";

import { Scene } from "./Scene";
import { HeroObjects } from "./HeroObjects";

export function HeroStaticFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-br from-warm-white via-white to-cream-alt p-6 shadow-gold-soft"
    >
      <svg
        viewBox="0 0 360 280"
        className="h-full w-full max-w-[340px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="28" y="220" width="304" height="16" rx="8" fill="#0B1F3A" />
        <rect x="64" y="168" width="44" height="52" rx="8" fill="#1E8E3E" fillOpacity="0.75" />
        <rect x="124" y="132" width="44" height="88" rx="8" fill="#1E8E3E" fillOpacity="0.85" />
        <rect x="184" y="96" width="44" height="124" rx="8" fill="#1E8E3E" fillOpacity="0.95" />
        <rect x="244" y="58" width="44" height="162" rx="8" fill="#1E8E3E" />
        <path
          d="M54 152L144 102L208 68L290 26"
          stroke="#C9962B"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M266 22L296 24L284 52"
          stroke="#C9962B"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="74" cy="74" r="30" fill="#F3D58A" stroke="#C9962B" strokeWidth="5" />
        <text x="74" y="85" textAnchor="middle" fill="#0B1F3A" fontSize="30" fontWeight="700">
          ₹
        </text>
        <circle cx="294" cy="112" r="24" fill="#F3D58A" stroke="#C9962B" strokeWidth="4" />
        <text x="294" y="121" textAnchor="middle" fill="#0B1F3A" fontSize="24" fontWeight="700">
          ₹
        </text>
      </svg>
    </div>
  );
}

export default function HeroScene() {
  return (
    <Scene
      className="h-[310px] w-full overflow-hidden rounded-3xl border border-gold/25 bg-warm-white shadow-gold-soft sm:h-[380px] lg:h-[430px]"
      fallback={<HeroStaticFallback />}
    >
      <HeroObjects />
    </Scene>
  );
}
