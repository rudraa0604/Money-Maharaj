import { redactSensitiveText } from "@/backend/whatsapp/redact";

const PHONE_RE = /\b(?:\+?91[\s-]?)?[6-9]\d{9}\b|\b\d{10,15}\b/g;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const BEARER_RE = /\bBearer\s+[A-Za-z0-9\-._~+/]+=*/gi;

export function sanitizeLogMessage(input: string): string {
  const { redacted } = redactSensitiveText(input);
  return redacted
    .replace(BEARER_RE, "Bearer [REDACTED]")
    .replace(EMAIL_RE, "[REDACTED-EMAIL]")
    .replace(PHONE_RE, "[REDACTED-PHONE]");
}

export function logSafeError(scope: string, error: unknown): void {
  const rawMessage =
    error instanceof Error ? error.message : typeof error === "string" ? error : "Unknown error";
  console.error(`[${scope}] ${sanitizeLogMessage(rawMessage)}`);
}

export function logSafeInfo(scope: string, message: string): void {
  console.info(`[${scope}] ${sanitizeLogMessage(message)}`);
}
