import type { Metadata } from "next";
import { siteConfig, type Locale } from "@/config/site";

export function getSiteBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw && raw.startsWith("http")) {
    return raw.replace(/\/+$/, "");
  }
  return "https://moneymaharaj.example";
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
}): Metadata {
  const baseUrl = getSiteBaseUrl();
  const normalizedPath = path === "/" ? "" : path;
  const enUrl = normalizedPath ? `${baseUrl}${normalizedPath}` : `${baseUrl}/`;
  const hiUrl = `${baseUrl}/hi${normalizedPath}`;
  const canonicalUrl = locale === "en" ? enUrl : hiUrl;

  return {
    title,
    description,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: enUrl,
        hi: hiUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: siteConfig.brandName,
      locale: locale === "hi" ? "hi_IN" : "en_IN",
      type: "website",
      images: [
        {
          url: `${baseUrl}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: siteConfig.brandName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${baseUrl}/opengraph-image`],
    },
  };
}
