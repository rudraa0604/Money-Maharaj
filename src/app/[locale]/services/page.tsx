import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { servicesConfig } from "@/config/services";
import type { Locale } from "@/config/site";
import { buildPageMetadata } from "@/frontend/lib/seo";
import { Section } from "@/frontend/components/ui/Section";
import { Badge } from "@/frontend/components/ui/badge";
import { ServiceCard } from "@/frontend/components/ui/ServiceCard";
import { ServiceVisual } from "@/frontend/components/ui/ServiceVisual";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = (locale === "en" ? "en" : "hi") as Locale;
  const tSec = await getTranslations({
    locale: typedLocale,
    namespace: "servicesSection",
  });
  return buildPageMetadata({
    locale: typedLocale,
    path: "/services",
    title: `${tSec("title")} | Money Maharaj`,
    description: tSec("subtitle"),
  });
}

export default async function ServicesListPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tSec = await getTranslations({ locale, namespace: "servicesSection" });
  const tServices = await getTranslations({ locale, namespace: "services" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <Section tone="warm">
      <div className="mx-auto max-w-2xl text-center">
        <Badge variant="green">{tSec("eyebrow")}</Badge>
        <h1 className="mt-3 text-3xl font-bold text-navy sm:text-5xl">
          {tSec("title")}
        </h1>
        <p className="mt-3 text-base text-navy-soft sm:text-lg">
          {tSec("subtitle")}
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {servicesConfig.map((service) => (
          <ServiceCard
            key={service.slug}
            service={service}
            title={tServices(`${service.slug}.title`)}
            description={tServices(`${service.slug}.short`)}
            learnMoreLabel={tCommon("learnMore")}
            enquiryLabel={tCommon("enquiryFormCta")}
            visual3d={
              <ServiceVisual
                service={service}
                alt={tServices(`${service.slug}.title`)}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
              />
            }
          />
        ))}
      </div>
    </Section>
  );
}
