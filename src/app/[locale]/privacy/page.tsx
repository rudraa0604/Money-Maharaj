import type { Metadata } from "next";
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
  const tPrivacy = await getTranslations({
    locale: typedLocale,
    namespace: "privacyPage",
  });
  return buildPageMetadata({
    locale: typedLocale,
    path: "/privacy",
    title: `${tPrivacy("title")} | Money Maharaj`,
    description: tPrivacy("subtitle"),
  });
}
import { Section } from "@/frontend/components/ui/Section";
import { Badge } from "@/frontend/components/ui/badge";

export default async function PrivacyPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tPrivacy = await getTranslations({ locale, namespace: "privacyPage" });
  const sections = tPrivacy.raw("sections") as Array<{
    heading: string;
    body: string;
  }>;

  return (
    <Section tone="warm">
      <div className="mx-auto max-w-3xl space-y-4">
        <Badge variant="navy">{siteConfig.legalName}</Badge>
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">
          {tPrivacy("title")}
        </h1>
        <p className="text-base text-navy-soft sm:text-lg">
          {tPrivacy("subtitle")}
        </p>

        <div className="mt-8 space-y-5 pt-2">
          {sections.map((sec) => (
            <div
              key={sec.heading}
              className="rounded-3xl border border-gold/25 bg-surface p-6 shadow-gold-soft"
            >
              <h2 className="text-lg font-bold text-navy sm:text-xl">
                {sec.heading}
              </h2>
              <p className="mt-2 text-base leading-relaxed text-navy-soft">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
