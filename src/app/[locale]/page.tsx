import {
  CheckCircle2,
  ShieldCheck,
  MessageSquareHeart,
  Sparkles,
  Megaphone,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { servicesConfig } from "@/config/services";
import { CinematicBullIntro } from "@/frontend/components/ui/CinematicBullIntro";
import { HeroVisual } from "@/frontend/components/ui/HeroVisual";
import { ServiceVisual } from "@/frontend/components/ui/ServiceVisual";
import { ServiceShowcaseRow } from "@/frontend/components/ui/ServiceShowcaseRow";
import { Section } from "@/frontend/components/ui/Section";
import { Badge } from "@/frontend/components/ui/badge";
import { EnquiryButton } from "@/frontend/components/ui/EnquiryButton";
import { FAQ, type FAQItem } from "@/frontend/components/ui/FAQ";
import { ScrollReveal } from "@/frontend/components/ui/ScrollReveal";
import { SpotlightCard } from "@/frontend/components/ui/SpotlightCard";
import { Link } from "@/i18n/navigation";

export default async function HomePage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tHero = await getTranslations({ locale, namespace: "hero" });
  const tTrust = await getTranslations({ locale, namespace: "trust" });
  const tServicesSec = await getTranslations({
    locale,
    namespace: "servicesSection",
  });
  const tServices = await getTranslations({ locale, namespace: "services" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const tHow = await getTranslations({ locale, namespace: "howItWorks" });
  const tWhy = await getTranslations({ locale, namespace: "whyUs" });
  const tFaq = await getTranslations({ locale, namespace: "homeFaq" });
  const tFinal = await getTranslations({ locale, namespace: "finalCta" });

  const howSteps = tHow.raw("steps") as Array<{
    step: string;
    title: string;
    description: string;
  }>;
  const whyPoints = tWhy.raw("points") as Array<{
    title: string;
    description: string;
  }>;
  const faqItems = tFaq.raw("items") as FAQItem[];

  return (
    <>
      <CinematicBullIntro />
      {/* 1. Hero */}
      <Section tone="warm" className="pt-8 pb-12 sm:pt-14 sm:pb-16">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <Badge variant="gold" className="shiny-badge">
              {tHero("badge")}
            </Badge>
            <h1 className="text-3xl font-bold leading-tight text-navy sm:text-5xl">
              {tHero("headline")}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-navy-soft sm:text-lg">
              {tHero("subline")}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <EnquiryButton size="lg" label={tHero("primaryCta")} />
              {siteConfig.contact.whatsappChannelUrl ? (
                <a
                  href={siteConfig.contact.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-gold/45 bg-surface px-6 py-3 text-base font-semibold text-navy transition-colors hover:bg-cream-alt sm:text-lg"
                >
                  <Megaphone className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                  <span>{tHero("channelCta")}</span>
                </a>
              ) : null}
              <Link
                href="/services"
                className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-gold/30 bg-warm-white px-6 py-3 text-base font-semibold text-navy-soft transition-colors hover:bg-cream-alt hover:text-navy sm:text-lg"
              >
                {tHero("secondaryCta")}
              </Link>
            </div>
            <p className="text-xs font-medium text-muted-slate sm:text-sm">
              {tHero("note")}
            </p>
          </div>

          <div className="lg:col-span-6">
            <HeroVisual alt={tHero("imageAlt")} />
          </div>
        </div>
      </Section>

      {/* 2. Trust strip (registrations as placeholders) */}
      <section
        aria-label={tTrust("title")}
        className="border-y border-gold/25 bg-surface py-5"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="mb-3 text-center text-xs font-semibold tracking-wide text-muted-slate">
            {tTrust("title")}
          </p>
          <div className="grid grid-cols-1 gap-2.5 text-center sm:grid-cols-2 lg:grid-cols-4">
            {(["amfi", "sebi", "irdai", "csc"] as const).map((key) => (
              <div
                key={key}
                className="flex items-center justify-center gap-2 rounded-xl border border-gold/25 bg-warm-white px-3 py-2 text-xs font-semibold text-navy sm:text-sm"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span>{tTrust(`items.${key}`)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Services (line-by-line alternating scroll showcase) */}
      <Section tone="warm" id="services">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="green">{tServicesSec("eyebrow")}</Badge>
          <h2 className="mt-3 text-2xl font-bold text-navy sm:text-4xl">
            {tServicesSec("title")}
          </h2>
          <p className="mt-3 text-base text-navy-soft">
            {tServicesSec("subtitle")}
          </p>

          <nav
            aria-label={tServicesSec("eyebrow")}
            className="mt-6 flex flex-wrap justify-center gap-2"
          >
            {servicesConfig.map((service, index) => (
              <a
                key={service.slug}
                href={`#service-${service.slug}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-gold/30 bg-surface px-3.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-gold hover:bg-cream-alt sm:text-sm"
              >
                <span className="text-gold">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{tServices(`${service.slug}.title`)}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 space-y-6 sm:space-y-8 lg:space-y-10">
          {servicesConfig.map((service, index) => (
            <ServiceShowcaseRow
              key={service.slug}
              index={index}
              service={service}
              title={tServices(`${service.slug}.title`)}
              badge={tServices(`${service.slug}.badge`)}
              whatQuestion={tServices(`${service.slug}.whatQuestion`)}
              whatAnswer={tServices(`${service.slug}.whatAnswer`)}
              whyQuestion={tServices(`${service.slug}.whyQuestion`)}
              whyAnswer={tServices(`${service.slug}.whyAnswer`)}
              safetyNote={tServices(`${service.slug}.safetyNote`)}
              enquiryLabel={tCommon("enquiryFormCta")}
              learnMoreLabel={tCommon("learnMore")}
              visual={
                <ServiceVisual
                  service={service}
                  alt={tServices(`${service.slug}.title`)}
                  sizes="(max-width: 1024px) 100vw, 440px"
                />
              }
            />
          ))}
        </div>
      </Section>

      {/* 4. How it works (3 steps) */}
      <Section tone="white">
        <ScrollReveal staggerSelector=".how-step-item">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="gold">{tHow("eyebrow")}</Badge>
            <h2 className="mt-3 text-2xl font-bold text-navy sm:text-4xl">
              {tHow("title")}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {howSteps.map((step) => (
              <div key={step.step} className="how-step-item">
                <SpotlightCard className="h-full border border-gold/25 bg-warm-white p-6 shadow-gold-soft hover:border-gold/55">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-btn-primary font-heading text-base font-bold text-on-btn-primary">
                    {step.step}
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-soft sm:text-base">
                    {step.description}
                  </p>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </Section>

      {/* 5. Why Money Maharaj */}
      <Section tone="cream">
        <ScrollReveal staggerSelector=".why-item">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="navy">{tWhy("eyebrow")}</Badge>
            <h2 className="mt-3 text-2xl font-bold text-navy sm:text-4xl">
              {tWhy("title")}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {whyPoints.map((point) => (
              <div key={point.title} className="why-item">
                <SpotlightCard className="h-full border border-gold/30 bg-surface p-6 shadow-gold-soft hover:border-gold/55">
                  <div className="flex items-start gap-4">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-green-light text-gold">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold text-navy">{point.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-navy-soft sm:text-base">
                        {point.description}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </Section>

      {/* 6. FAQ */}
      <Section tone="white">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <Badge variant="gold">{tFaq("eyebrow")}</Badge>
            <h2 className="mt-3 text-2xl font-bold text-navy sm:text-4xl">
              {tFaq("title")}
            </h2>
          </div>
          <div className="mt-8">
            <FAQ items={faqItems} />
          </div>
        </div>
      </Section>

      {/* 7. Final Call-to-Action */}
      <Section tone="warm">
        <SpotlightCard className="border border-gold/40 bg-gradient-to-br from-surface via-warm-white to-cream-alt p-8 text-center shadow-gold-soft sm:p-12">
          <div className="mx-auto max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-green-light px-4 py-1.5 text-xs font-semibold text-gold">
              <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tCommon("noWebsitePayments")}</span>
            </div>
            <h2 className="text-2xl font-bold text-navy sm:text-4xl">
              {tFinal("title")}
            </h2>
            <p className="text-base text-navy-soft sm:text-lg">
              {tFinal("subtitle")}
            </p>
            <div className="pt-2">
              <EnquiryButton size="lg" label={tFinal("button")} />
            </div>
          </div>
        </SpotlightCard>
      </Section>
    </>
  );
}
