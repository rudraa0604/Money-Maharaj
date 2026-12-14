"use client";

import dynamic from "next/dynamic";
import { HeroStaticFallback } from "./HeroScene";

export const HeroSceneDynamic = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="h-[310px] w-full sm:h-[380px] lg:h-[430px]">
      <HeroStaticFallback />
    </div>
  ),
});
