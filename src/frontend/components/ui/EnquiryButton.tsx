"use client";

import { ClipboardList } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ServiceSlug } from "@/config/services";
import { cn } from "@/frontend/lib/utils";
import { useEnquiryModal } from "./EnquiryContext";

export interface EnquiryButtonProps {
  serviceSlug?: ServiceSlug | "other";
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "solid" | "outline";
  className?: string;
}

const sizeClasses: Record<NonNullable<EnquiryButtonProps["size"]>, string> = {
  sm: "h-10 px-4 text-sm rounded-xl",
  md: "h-12 px-6 text-base rounded-2xl",
  lg: "h-14 px-7 text-base sm:text-lg rounded-2xl",
};

export function EnquiryButton({
  serviceSlug = "other",
  label,
  size = "md",
  variant = "solid",
  className,
}: EnquiryButtonProps) {
  const { openEnquiry } = useEnquiryModal();
  const t = useTranslations("common");

  return (
    <button
      type="button"
      onClick={() => openEnquiry(serviceSlug)}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 cursor-pointer",
        sizeClasses[size],
        variant === "solid"
          ? "bg-green text-on-green shadow-md hover:bg-gold hover:text-on-green hover:-translate-y-0.5"
          : "border border-green/45 bg-green-light text-gold hover:bg-green hover:text-on-green",
        className
      )}
    >
      <ClipboardList className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{label ?? t("enquiryFormCta")}</span>
    </button>
  );
}

export function FloatingEnquiryButton() {
  const { openEnquiry } = useEnquiryModal();
  const t = useTranslations("common");

  return (
    <button
      type="button"
      onClick={() => openEnquiry("other")}
      aria-label={t("floatingEnquiryLabel")}
      className="animate-whatsapp-pulse fixed right-4 bottom-4 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-green px-4 text-sm font-semibold text-on-green shadow-xl transition-transform hover:scale-105 hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:right-6 sm:bottom-6 sm:px-5 cursor-pointer"
    >
      <ClipboardList className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">{t("floatingEnquiryLabel")}</span>
    </button>
  );
}
