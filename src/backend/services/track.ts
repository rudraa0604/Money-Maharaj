import { z } from "zod";
import { createHash } from "node:crypto";

export const trackPayloadSchema = z
  .object({
    type: z.enum(["page_view", "whatsapp_click"]),
    path: z.string().min(1).max(200),
    service: z.string().min(1).max(64).optional(),
    locale: z.enum(["hi", "en"]),
  })
  .strict();

export type TrackPayload = z.infer<typeof trackPayloadSchema>;

const BOT_UA_RE =
  /(bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|headlesschrome|lighthouse|curl|wget|python-requests|go-http-client|uptime|pingdom|ahrefs|semrush|mj12bot)/i;

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent || userAgent.trim().length < 8) return true;
  return BOT_UA_RE.test(userAgent);
}

/**
 * Computes an irreversible daily visitor hash without storing raw IP or cookies.
 */
export function computeVisitorHash(params: {
  ip: string;
  userAgent: string;
  salt: string;
  dateUtc?: string;
}): string {
  const day = params.dateUtc ?? new Date().toISOString().slice(0, 10);
  return createHash("sha256")
    .update(`${params.ip}|${params.userAgent}|${day}|${params.salt}`)
    .digest("hex");
}
