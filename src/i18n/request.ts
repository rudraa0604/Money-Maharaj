import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";
import type { Locale } from "@/config/site";

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.includes(locale as Locale)) {
    locale = routing.defaultLocale;
  }

  const messages = (await import(`@/frontend/messages/${locale}.json`)).default;

  return {
    locale,
    messages,
  };
});
