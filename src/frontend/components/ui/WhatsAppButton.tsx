"use client";

import { MessageCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import type { Locale } from "@/config/site";
import { buildWhatsAppLink } from "@/frontend/lib/whatsapp-link";
import { trackClientEvent } from "@/frontend/lib/track-client";
import { cn } from "@/frontend/lib/utils";

export interface WhatsAppButtonProps {
  serviceSlug?: string;
  serviceName?: string;
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "solid" | "outline";
  className?: string;
}

const sizeClasses: Record<NonNullable<WhatsAppButtonProps["size"]>, string> = {
  sm: "min-h-10 px-4 py-2 text-sm rounded-xl",
  md: "min-h-12 px-6 py-2.5 text-base rounded-2xl",
  lg: "min-h-14 px-7 py-3 text-base sm:text-lg rounded-2xl",
};

export function WhatsAppButton({
  serviceSlug,
  serviceName,
  label,
  size = "md",
  variant = "solid",
  className,
}: WhatsAppButtonProps) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const t = useTranslations("common");
  const href = buildWhatsAppLink({ locale, serviceName });

  const handleClick = () => {
    trackClientEvent({
      type: "whatsapp_click",
      path: `/${locale}${pathname === "/" ? "" : pathname}`,
      service: serviceSlug,
      locale,
    });
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
        sizeClasses[size],
        variant === "solid"
          ? "bg-green text-on-green shadow-md hover:bg-gold hover:text-on-green hover:-translate-y-0.5"
          : "border border-green/45 bg-green-light text-gold hover:bg-green hover:text-on-green",
        className
      )}
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{label ?? t("talkOnWhatsapp")}</span>
    </a>
  );
}

export function FloatingWhatsAppButton() {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const t = useTranslations("common");
  const href = buildWhatsAppLink({ locale });

  const handleClick = () => {
    trackClientEvent({
      type: "whatsapp_click",
      path: `/${locale}${pathname === "/" ? "" : pathname}`,
      service: "floating-cta",
      locale,
    });
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-label={t("floatingWhatsappLabel")}
      className="animate-whatsapp-pulse fixed right-4 bottom-4 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-green px-4 text-sm font-semibold text-on-green shadow-xl transition-transform hover:scale-105 hover:bg-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:right-6 sm:bottom-6 sm:px-5"
    >
      <MessageCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">{t("floatingWhatsappLabel")}</span>
    </a>
  );
}
