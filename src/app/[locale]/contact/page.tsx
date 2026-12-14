import type { Metadata } from "next";
import {
  Clock,
  Mail,
  MapPin,
  Phone,
  ExternalLink,
  Megaphone,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { siteConfig, type Locale } from "@/config/site";
import { buildPageMetadata } from "@/frontend/lib/seo";
import { Section } from "@/frontend/components/ui/Section";
import { Badge } from "@/frontend/components/ui/badge";
import { EnquiryButton } from "@/frontend/components/ui/EnquiryButton";
import { WhatsAppButton } from "@/frontend/components/ui/WhatsAppButton";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = (locale === "en" ? "en" : "hi") as Locale;
  const tContact = await getTranslations({
    locale: typedLocale,
    namespace: "contactPage",
  });
  return buildPageMetadata({
    locale: typedLocale,
    path: "/contact",
    title: `${tContact("title")} | Money Maharaj`,
    description: tContact("subtitle"),
  });
}

export default async function ContactPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tContact = await getTranslations({ locale, namespace: "contactPage" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const hasChannelUrl = siteConfig.contact.whatsappChannelUrl.trim().length > 0;

  return (
    <Section tone="warm">
      <div className="mx-auto max-w-3xl space-y-4">
        <Badge variant="green">{tBrand("name")}</Badge>
        <h1 className="text-3xl font-bold text-navy sm:text-5xl">
          {tContact("title")}
        </h1>
        <p className="text-base text-navy-soft sm:text-lg">
          {tContact("subtitle")}
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-6 rounded-3xl border border-green/35 bg-surface p-7 shadow-gold-soft">
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-navy">
              {tContact("enquiryTitle")}
            </h2>
            <p className="text-base leading-relaxed text-navy-soft">
              {tContact("enquiryBody")}
            </p>
            <p className="text-sm font-medium text-muted-slate">
              {tCommon("noWebsitePayments")}
            </p>
          </div>
          <EnquiryButton size="lg" className="w-full" />

          <div className="space-y-3 border-t border-gold/20 pt-5">
            <h3 className="text-lg font-bold text-navy">
              {tContact("whatsappTitle")}
            </h3>
            <p className="text-sm leading-relaxed text-navy-soft">
              {tContact("whatsappBody")}
            </p>
            <div className="flex flex-col gap-3">
              <WhatsAppButton
                size="md"
                variant="outline"
                label={`${tCommon("talkOnWhatsapp")} (${siteConfig.contact.phoneDisplay})`}
                className="w-full text-center"
              />
              {hasChannelUrl ? (
                <a
                  href={siteConfig.contact.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-gold/40 bg-warm-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cream-alt"
                >
                  <Megaphone className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{tContact("whatsappChannelCta")}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-slate" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-gold/30 bg-surface p-7 shadow-gold-soft">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-slate">
                {tCommon("officeAddressLabel")}
              </p>
              <p className="mt-0.5 text-base font-medium text-navy">
                {tBrand("address")}
              </p>
              <a
                href={siteConfig.address.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:underline"
              >
                <span>{tContact("mapCta")}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3 border-t border-gold/15 pt-4">
            <Phone className="mt-1 h-5 w-5 shrink-0 text-green" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-slate">
                {tCommon("phoneWhatsappLabel")}
              </p>
              <p className="mt-0.5 text-base font-semibold text-navy">
                {siteConfig.contact.phoneDisplay}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 border-t border-gold/15 pt-4">
            <Mail className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-slate">
                {tCommon("emailLabel")}
              </p>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="mt-0.5 block break-all text-base font-medium text-navy hover:text-gold hover:underline"
              >
                {siteConfig.contact.email}
              </a>
            </div>
          </div>

          {hasChannelUrl ? (
            <div className="flex items-start gap-3 border-t border-gold/15 pt-4">
              <Megaphone className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-slate">
                  {tCommon("whatsappChannelLabel")}
                </p>
                <a
                  href={siteConfig.contact.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1.5 break-all text-base font-semibold text-gold hover:underline"
                >
                  <span>{tContact("whatsappChannelCta")}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : null}

          <div className="flex items-start gap-3 border-t border-gold/15 pt-4">
            <Clock className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-slate">
                {tCommon("workingHoursLabel")}
              </p>
              <p className="mt-0.5 text-base font-medium text-navy">
                {tBrand("workingHours")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
