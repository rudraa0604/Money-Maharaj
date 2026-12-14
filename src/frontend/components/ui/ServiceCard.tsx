import * as React from "react";
import {
  TrendingUp,
  PieChart,
  Coins,
  HeartPulse,
  ShieldCheck,
  Car,
  FileBadge,
  Landmark,
  ArrowRight,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { ServiceConfig } from "@/config/services";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { EnquiryButton } from "./EnquiryButton";
import { cn } from "@/frontend/lib/utils";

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
  gold: "bg-gold-light/20 text-gold border-gold/40",
  green: "bg-green-light text-gold border-green/40",
  navy: "bg-warm-white text-navy border-gold/30",
};

export interface ServiceCardProps {
  service: ServiceConfig;
  title: string;
  description: string;
  learnMoreLabel: string;
  enquiryLabel: string;
  visual3d?: React.ReactNode;
}

export function ServiceCard({
  service,
  title,
  description,
  learnMoreLabel,
  enquiryLabel,
  visual3d,
}: ServiceCardProps) {
  const Icon = iconMap[service.icon];

  return (
    <Card className="group flex h-full flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-gold/60">
      <CardHeader className="pb-3">
        {visual3d ? (
          <div className="mb-4 aspect-[5/4] w-full overflow-hidden rounded-[22px] border border-gold/25 bg-warm-white">
            {visual3d}
          </div>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <span
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-2xl border",
              toneStyles[service.accentTone]
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <CardTitle className="mt-3 text-xl font-bold text-navy">
          {title}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-5">
        <p className="text-sm leading-relaxed text-navy-soft sm:text-base">
          {description}
        </p>

        <div className="flex flex-col gap-2.5 pt-1">
          <EnquiryButton
            serviceSlug={service.slug}
            label={enquiryLabel}
            size="sm"
            className="w-full"
          />
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold text-navy transition-colors hover:bg-cream-alt"
          >
            <span>{learnMoreLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
