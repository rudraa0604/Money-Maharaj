import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, HelpCircle, Lightbulb, ShieldAlert } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getServiceBySlug, servicesConfig } from "@/config/services";
import type { Locale } from "@/config/site";
import { buildPageMetadata } from "@/frontend/lib/seo";
import { Section } from "@/frontend/components/ui/Section";
import { Badge } from "@/frontend/components/ui/badge";
import { EnquiryButton } from "@/frontend/components/ui/EnquiryButton";
import { FAQ, type FAQItem } from "@/frontend/components/ui/FAQ";
import { ServiceVisual } from "@/frontend/components/ui/ServiceVisual";
import { Link } from "@/i18n/navigation";

export function generateStaticParams() {
  return servicesConfig.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};
  const typedLocale = (locale === "en" ? "en" : "hi") as Locale;
  const tServices = await getTranslations({
    locale: typedLocale,
    namespace: "services",
  });
  return buildPageMetadata({
    locale: typedLocale,
    path: `/services/${service.slug}`,
    title: `${tServices(`${service.slug}.title`)} | Money Maharaj`,
    description: tServices(`${service.slug}.short`),
  });
}

export default async function ServiceDetailPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string; slug: string }>;
}>) {
  const { locale, slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) {
    notFound();
  }

  setRequestLocale(locale);
  const tServices = await getTranslations({ locale, namespace: "services" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const title = tServices(`${service.slug}.title`);
  const badge = tServices(`${service.slug}.badge`);
  const overview = tServices(`${service.slug}.overview`);
  const whatQuestion = tServices(`${service.slug}.whatQuestion`);
  const whatAnswer = tServices(`${service.slug}.whatAnswer`);
  const whyQuestion = tServices(`${service.slug}.whyQuestion`);
  const whyAnswer = tServices(`${service.slug}.whyAnswer`);
  const safetyNote = tServices(`${service.slug}.safetyNote`);
  const howWeHelp = tServices.raw(`${service.slug}.howWeHelp`) as string[];
  const faqs = tServices.raw(`${service.slug}.faqs`) as FAQItem[];

  return (
    <>
      <Section tone="warm" className="pt-8 pb-12 sm:pt-12">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 rounded-xl px-2 py-1 text-sm font-semibold text-navy hover:bg-cream-alt"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{tCommon("backToServices")}</span>
        </Link>

        <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Badge variant="gold">{badge}</Badge>
            <h1 className="text-3xl font-bold text-navy sm:text-5xl">
              {title}
            </h1>
            <p className="text-base leading-relaxed text-navy-soft sm:text-lg">
              {overview}
            </p>
            <div className="pt-1">
              <EnquiryButton
                serviceSlug={service.slug}
                label={tCommon("enquiryFormCta")}
                size="lg"
              />
            </div>
            <p className="text-xs text-muted-slate sm:text-sm">
              {tCommon("noWebsitePayments")}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[5/4] w-full overflow-hidden rounded-[28px] border border-gold/30 bg-surface shadow-gold-soft sm:rounded-[32px]">
              <ServiceVisual
                service={service}
                alt={title}
                sizes="(max-width: 1024px) 100vw, 480px"
                priority
                float
              />
            </div>
          </div>
        </div>
      </Section>

      <Section tone="cream" className="py-10 sm:py-12">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">
            {tCommon("whatAndWhyTitle")}
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-gold/25 bg-surface p-6 shadow-gold-soft">
            <div className="flex items-start gap-3">
              <HelpCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-gold"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-lg font-bold text-navy sm:text-xl">
                  {whatQuestion}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-soft sm:text-base">
                  {whatAnswer}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-gold/25 bg-surface p-6 shadow-gold-soft">
            <div className="flex items-start gap-3">
              <Lightbulb
                className="mt-0.5 h-5 w-5 shrink-0 text-gold"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-lg font-bold text-navy sm:text-xl">
                  {whyQuestion}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-soft sm:text-base">
                  {whyAnswer}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="white">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">
              {tCommon("howWeHelpTitle")}
            </h2>
            <div className="grid gap-4">
              {howWeHelp.map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-3 rounded-2xl border border-gold/25 bg-warm-white p-5"
                >
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-green"
                    aria-hidden="true"
                  />
                  <p className="text-base text-navy">{point}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-gold/35 bg-cream-alt/70 p-6">
              <div className="flex items-start gap-3">
                <ShieldAlert
                  className="mt-0.5 h-5 w-5 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <p className="text-sm leading-relaxed text-navy-soft sm:text-base">
                  {safetyNote}
                </p>
              </div>
              <div className="mt-5">
                <EnquiryButton
                  serviceSlug={service.slug}
                  label={tCommon("enquiryFormCta")}
                  size="md"
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="warm">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-6 text-center text-2xl font-bold text-navy sm:text-3xl">
            {tCommon("serviceFaqTitle")}
          </h2>
          <FAQ items={faqs} />
        </div>
      </Section>
    </>
  );
}
