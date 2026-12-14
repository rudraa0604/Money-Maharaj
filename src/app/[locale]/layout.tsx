import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { siteConfig, type Locale } from "@/config/site";
import { buildPageMetadata, getSiteBaseUrl } from "@/frontend/lib/seo";
import { Header } from "@/frontend/components/ui/Header";
import { Footer } from "@/frontend/components/ui/Footer";
import { FloatingEnquiryButton } from "@/frontend/components/ui/EnquiryButton";
import { EnquiryProvider } from "@/frontend/components/ui/EnquiryContext";
import { EnquiryModal } from "@/frontend/components/ui/EnquiryModal";
import { LocaleLangSync } from "@/frontend/components/ui/LocaleLangSync";
import { SmoothScroll } from "@/frontend/components/ui/SmoothScroll";
import { PageViewTracker } from "@/frontend/components/ui/PageViewTracker";
import { CookieBanner } from "@/frontend/components/ui/CookieBanner";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const validLocale: Locale = routing.locales.includes(locale as Locale)
    ? (locale as Locale)
    : siteConfig.defaultLocale;

  const tMeta = await getTranslations({
    locale: validLocale,
    namespace: "meta",
  });

  return buildPageMetadata({
    locale: validLocale,
    path: "/",
    title: tMeta("siteTitle"),
    description: tMeta("siteDescription"),
  });
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  setRequestLocale(typedLocale);
  const messages = await getMessages();
  const baseUrl = getSiteBaseUrl();

  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    name: siteConfig.brandName,
    legalName: siteConfig.legalName,
    url: typedLocale === "en" ? baseUrl : `${baseUrl}/hi`,
    logo: `${baseUrl}/logo.png`,
    telephone: siteConfig.contact.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.street,
      addressLocality: siteConfig.address.district,
      addressRegion: siteConfig.address.state,
      postalCode: siteConfig.address.postalCode,
      addressCountry: siteConfig.address.country,
    },
    openingHours: "Mo-Sa 10:00-19:00",
  };

  return (
    <NextIntlClientProvider locale={typedLocale} messages={messages}>
      <LocaleLangSync locale={typedLocale} />
      <PageViewTracker />
      <script type="application/ld+json">
        {JSON.stringify(localBusinessJsonLd)}
      </script>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-warm-white"
      >
        {typedLocale === "hi" ? "मुख्य सामग्री पर जाएँ" : "Skip to content"}
      </a>
      <SmoothScroll>
        <EnquiryProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer locale={typedLocale} />
            <CookieBanner />
            <FloatingEnquiryButton />
          </div>
          <EnquiryModal />
        </EnquiryProvider>
      </SmoothScroll>
    </NextIntlClientProvider>
  );
}
