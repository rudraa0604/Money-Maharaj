import { NextResponse, type NextRequest } from "next/server";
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

  let response: NextResponse;
  if (pathname === "/") {
    const savedLocale = request.cookies.get("MM_LOCALE")?.value;
    const targetLocale = savedLocale === "en" ? "en" : "hi";
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = `/${targetLocale}`;
    response = NextResponse.redirect(redirectUrl);
  } else if (bypassI18n) {
    response = NextResponse.next({
      request: { headers: requestHeaders },
    });
  } else {
    const i18nResponse = handleI18nRouting(request);
    // Propagate x-nonce to Next.js server render when rewriting/continuing
    i18nResponse.headers.set("x-middleware-request-x-nonce", nonce);
    response = i18nResponse;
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
