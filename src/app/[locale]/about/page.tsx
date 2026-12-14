import type { Metadata } from "next";
import { Building2, MapPin, ShieldCheck } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { siteConfig, type Locale } from "@/config/site";
import { buildPageMetadata } from "@/frontend/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = (locale === "en" ? "en" : "hi") as Locale;
  const tAbout = await getTranslations({
    locale: typedLocale,
    namespace: "aboutPage",
  });
  return buildPageMetadata({
    locale: typedLocale,
    path: "/about",
    title: `${tAbout("title")} | Money Maharaj`,
    description: tAbout("subtitle"),
  });
}
import { Section } from "@/frontend/components/ui/Section";
import { Badge } from "@/frontend/components/ui/badge";
import { EnquiryButton } from "@/frontend/components/ui/EnquiryButton";

export default async function AboutPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tAbout = await getTranslations({ locale, namespace: "aboutPage" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  const tTrust = await getTranslations({ locale, namespace: "trust" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <>
      <Section tone="warm">
        <div className="mx-auto max-w-3xl space-y-4">
          <Badge variant="gold">{tBrand("name")}</Badge>
          <h1 className="text-3xl font-bold text-navy sm:text-5xl">
            {tAbout("title")}
          </h1>
          <p className="text-base text-navy-soft sm:text-lg">
            {tAbout("subtitle")}
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-gold/30 bg-surface p-6 shadow-gold-soft">
            <div className="flex items-center gap-2.5 text-navy">
              <Building2 className="h-5 w-5 text-gold" aria-hidden="true" />
              <h2 className="text-xl font-bold">{tAbout("storyTitle")}</h2>
            </div>
            <p className="mt-3 text-base leading-relaxed text-navy-soft">
              {tAbout("storyBody")}
            </p>
          </div>

          <div className="rounded-3xl border border-gold/30 bg-surface p-6 shadow-gold-soft">
            <div className="flex items-center gap-2.5 text-navy">
              <ShieldCheck className="h-5 w-5 text-green" aria-hidden="true" />
              <h2 className="text-xl font-bold">{tAbout("roleTitle")}</h2>
            </div>
            <p className="mt-3 text-base leading-relaxed text-navy-soft">
              {tAbout("roleBody")}
            </p>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-4xl rounded-3xl border border-gold/30 bg-cream-alt/70 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="font-heading text-lg font-bold text-navy">
                {siteConfig.legalName}
              </p>
              <p className="flex items-center gap-2 text-sm text-navy-soft">
                <MapPin className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span>{tBrand("address")}</span>
              </p>
              <p className="text-xs text-muted-slate">
                {tTrust("items.amfi")} · {tTrust("items.sebi")} ·{" "}
                {tTrust("items.irdai")} · {tTrust("items.csc")}
              </p>
            </div>
            <EnquiryButton label={tCommon("enquiryFormCta")} />
          </div>
        </div>
      </Section>
    </>
  );
}
