import { siteConfig, type Locale } from "@/config/site";

export interface BuildWhatsAppLinkOptions {
  locale: Locale;
  serviceName?: string;
  customMessage?: string;
}

/**
 * Builds a safe wa.me deep link using the single configured WhatsApp number
 * in config/site.ts with a prefilled bilingual greeting.
 */
export function buildWhatsAppLink({
  locale,
  serviceName,
  customMessage,
}: BuildWhatsAppLinkOptions): string {
  let message: string;

  if (customMessage && customMessage.trim().length > 0) {
    message = customMessage.trim();
  } else if (serviceName && serviceName.trim().length > 0) {
    message =
      locale === "hi"
        ? `नमस्ते मनी महाराज, मुझे ${serviceName.trim()} के बारे में जानकारी चाहिए।`
        : `Hello Money Maharaj, I want to know about ${serviceName.trim()}.`;
  } else {
    message =
      locale === "hi"
        ? "नमस्ते मनी महाराज, मुझे आपकी सेवाओं के बारे में जानकारी चाहिए।"
        : "Hello Money Maharaj, I want to know about your services.";
  }

  return `https://wa.me/${siteConfig.contact.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
