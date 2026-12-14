import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { servicesConfig } from "@/config/services";
import { getSiteBaseUrl } from "@/frontend/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteBaseUrl();
  const lastModified = new Date("2026-12-13T00:00:00.000Z");

  const staticPaths = [
    "",
    "/services",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
  ];
  const servicePaths = servicesConfig.map((s) => `/services/${s.slug}`);
  const allPaths = [...staticPaths, ...servicePaths];

  return allPaths.flatMap((path) => {
    const enUrl = path ? `${baseUrl}${path}` : `${baseUrl}/`;
    const hiUrl = `${baseUrl}/hi${path}`;
    return siteConfig.locales.map((locale) => ({
      url: locale === "en" ? enUrl : hiUrl,
      lastModified,
      changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1.0 : path.startsWith("/services") ? 0.85 : 0.7,
      alternates: {
        languages: {
          en: enUrl,
          hi: hiUrl,
        },
      },
    }));
  });
}
