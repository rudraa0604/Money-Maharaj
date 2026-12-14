import { NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { applySecurityHeaders } from "@/backend/services/security-headers";

const handleI18nRouting = createMiddleware(routing);

function generateNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") ?? "";
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const isLocalHost =
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("[::1]");

  // Force HTTPS in production behind reverse proxy (Vercel / custom host)
  if (
    process.env.NODE_ENV === "production" &&
    !isLocalHost &&
    forwardedProto === "http"
  ) {
    const httpsUrl = request.nextUrl.clone();
    httpsUrl.protocol = "https:";
    return NextResponse.redirect(httpsUrl, 308);
  }

  const nonce = generateNonce();
  const isDev = process.env.NODE_ENV !== "production";

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  const bypassI18n =
    pathname.startsWith("/api/") ||
    pathname.startsWith("/admin") ||
    pathname === "/opengraph-image" ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt";

  const isI18nRewritten = request.headers.get("x-mm-i18n-done") === "1";

  let response: NextResponse;
  if (bypassI18n || isI18nRewritten) {
    response = NextResponse.next({
      request: { headers: requestHeaders },
    });
  } else {
    requestHeaders.set("x-mm-i18n-done", "1");
    const i18nRequest = new NextRequest(request, { headers: requestHeaders });
    response = handleI18nRouting(i18nRequest);
  }

  applySecurityHeaders({
    headers: response.headers,
    nonce,
    pathname,
    isDev,
  });

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
