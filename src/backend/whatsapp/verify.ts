import { createHmac, timingSafeEqual } from "node:crypto";

export function signWhatsAppPayload(rawBody: string, appSecret: string): string {
  const digest = createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");
  return `sha256=${digest}`;
}

/**
 * Verifies Meta's X-Hub-Signature-256 header against the raw request body
 * using a constant-time comparison.
 */
export function verifyWhatsAppSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  appSecret: string
): boolean {
  if (!signatureHeader || !appSecret) return false;
  if (!signatureHeader.startsWith("sha256=")) return false;

  const expected = signWhatsAppPayload(rawBody, appSecret);
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader.trim(), "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Constant-time string comparison for webhook verify token handshakes.
 */
export function verifyHubToken(
  provided: string | null | undefined,
  expected: string
): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
