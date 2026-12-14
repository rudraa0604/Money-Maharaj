/**
 * Theme & feature preset controller.
 * Switch SITE_THEME back to "warm-light" (and ENABLE_BULL_INTRO to false)
 * at any time to restore the original warm-white + gold website 100% intact.
 */
export type SiteThemePreset = "dark-fintech" | "warm-light";

export const SITE_THEME: SiteThemePreset = "dark-fintech";
export const ENABLE_BULL_INTRO = true;

/**
 * Automated WhatsApp Cloud API bot is paused for now.
 * Visitors submit enquiries through the zero-cost Enquiry Form instead.
 */
export const ENABLE_WHATSAPP_BOT = false;
