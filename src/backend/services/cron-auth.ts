import { timingSafeEqual } from "node:crypto";

export function verifyCronBearer(
  authHeader: string | null | undefined,
  cronSecret: string | undefined
): boolean {
  if (!authHeader || !cronSecret) return false;
  if (!authHeader.startsWith("Bearer ")) return false;
  const provided = authHeader.slice(7).trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(cronSecret, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
