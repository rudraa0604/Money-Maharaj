import "server-only";
import { headers } from "next/headers";

/**
 * Verifies same-origin requests for state-changing admin routes/actions.
 */
export async function verifySameOriginRequest(
  request?: Request
): Promise<boolean> {
  const h = request ? request.headers : await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");

  if (!origin || !host) {
    return false;
  }

  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}
