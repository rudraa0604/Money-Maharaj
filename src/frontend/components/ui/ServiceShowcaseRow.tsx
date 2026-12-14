"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Car,
  Coins,
  FileBadge,
  HeartPulse,
  HelpCircle,
  Landmark,
  Lightbulb,
  PieChart,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import type { ServiceConfig } from "@/config/services";
import { Link } from "@/i18n/navigation";
import { cn } from "@/frontend/lib/utils";
import { Badge } from "./badge";
import { EnquiryButton } from "./EnquiryButton";
import { SpotlightCard } from "./SpotlightCard";

gsap.registerPlugin(ScrollTrigger);

const iconMap = {
  TrendingUp,
  PieChart,
  Coins,
  HeartPulse,
  ShieldCheck,
  Car,
  FileBadge,
  Landmark,
} as const;

const toneStyles: Record<ServiceConfig["accentTone"], string> = {
  gold: "border-gold/40 bg-gold-light/15 text-gold",
  green: "border-green/40 bg-green-light text-gold",
  navy: "border-gold/30 bg-warm-white text-navy",
};

export interface ServiceShowcaseRowProps {
  index: number;
  service: ServiceConfig;
  title: string;
  badge: string;
  whatQuestion: string;
  whatAnswer: string;
  whyQuestion: string;
  whyAnswer: string;
  safetyNote: string;
  enquiryLabel: string;
  learnMoreLabel: string;
  visual: React.ReactNode;
}

/**
 * Displays a single service in an alternating left/right showcase row with
 * GSAP scroll reveal and a floating visual slot.
 */
export function ServiceShowcaseRow({
  index,
  service,
  title,
  badge,
  whatQuestion,
  whatAnswer,
  whyQuestion,
  whyAnswer,
  safetyNote,
  enquiryLabel,
  learnMoreLabel,
  visual,
}: ServiceShowcaseRowProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const isOddRow = index % 2 === 1;
  const stepNumber = String(index + 1).padStart(2, "0");
  const Icon = iconMap[service.icon];

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const card = cardRef.current;
    if (!wrapper || !card) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const fromX = isOddRow ? 44 : -44;
    const ctx = gsap.context(() => {
      gsap.from(card, {
        x: fromX,
        y: 26,
        opacity: 0,
        duration: 0.72,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: wrapper,
          start: "top 90%",
          once: true,
        },
      });
    }, wrapper);

    return () => ctx.revert();
  }, [isOddRow]);

  return (
    <div
      id={`service-${service.slug}`}
      ref={wrapperRef}
      className="scroll-mt-24 overflow-hidden py-1"
    >
      <article ref={cardRef}>
        <SpotlightCard className="rounded-[30px] border border-gold/25 bg-surface/95 p-5 shadow-gold-soft hover:border-gold/55 sm:rounded-[34px] sm:p-7 lg:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Visual column — alternates Left on even rows, Right on odd rows */}
          <div
            className={cn(
              "lg:col-span-5",
              isOddRow ? "lg:order-2" : "lg:order-1"
            )}
          >
            <div className="animate-float-gentle relative aspect-[5/4] w-full overflow-hidden rounded-[26px] border border-gold/30 bg-warm-white shadow-gold-soft sm:rounded-[30px]">
              {visual}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3 z-30 inline-flex items-center rounded-full border border-gold/45 bg-surface/90 px-3 py-1 text-xs font-extrabold tracking-wider text-gold shadow-sm backdrop-blur-md"
              >
                {stepNumber}
              </span>
            </div>
          </div>

          {/* Content & Q&A column */}
          <div
            className={cn(
              "space-y-4 lg:col-span-7",
              isOddRow ? "lg:order-1" : "lg:order-2"
            )}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-xl border",
                  toneStyles[service.accentTone]
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="gold">{badge}</Badge>
            </div>

            <h3 className="text-2xl font-bold text-navy sm:text-3xl">
              {title}
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-gold/20 bg-warm-white/80 p-4">
                <div className="flex items-start gap-2">
                  <HelpCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-navy">
                      {whatQuestion}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-navy-soft">
                      {whatAnswer}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-gold/20 bg-warm-white/80 p-4">
                <div className="flex items-start gap-2">
                  <Lightbulb
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-navy">
                      {whyQuestion}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-navy-soft">
                      {whyAnswer}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-gold/20 bg-cream-alt/70 px-3.5 py-2.5 text-xs leading-relaxed text-navy-soft sm:text-sm">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                aria-hidden="true"
              />
              <span>{safetyNote}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <EnquiryButton
                serviceSlug={service.slug}
                label={enquiryLabel}
                size="md"
              />
              <Link
                href={`/services/${service.slug}`}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-gold/30 bg-warm-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-gold hover:bg-cream-alt"
              >
                <span>{learnMoreLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          </div>
        </SpotlightCard>
      </article>
    </div>
  );
}
