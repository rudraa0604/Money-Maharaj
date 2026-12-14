export function buildContentSecurityPolicy(params: {
  nonce: string;
  isApi?: boolean;
  isDev?: boolean;
}): string {
  if (params.isApi) {
    return "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
  }

  const supabaseHost = (() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    if (!url) return "";
    try {
      const host = new URL(url).host;
      return `https://${host} wss://${host}`;
    } catch {
      return "";
    }
  })();

  const scriptSrc = params.isDev
    ? `script-src 'self' 'nonce-${params.nonce}' 'strict-dynamic' 'unsafe-eval'`
    : `script-src 'self' 'nonce-${params.nonce}' 'strict-dynamic'`;

  const directives = [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "font-src 'self'",
    `connect-src 'self' ${supabaseHost || "https://*.supabase.co wss://*.supabase.co"}`,
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(params.isDev ? [] : ["upgrade-insecure-requests"]),
  ];

  return directives.join("; ");
}

export function applySecurityHeaders(params: {
  headers: Headers;
  nonce: string;
  pathname: string;
  isDev?: boolean;
}): void {
  const isApi = params.pathname.startsWith("/api/");
  const isAdmin = params.pathname.startsWith("/admin");

  params.headers.set(
    "Content-Security-Policy",
    buildContentSecurityPolicy({
      nonce: params.nonce,
      isApi,
      isDev: params.isDev,
    })
  );
  params.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  params.headers.set("X-Content-Type-Options", "nosniff");
  params.headers.set("X-Frame-Options", "DENY");
  params.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  params.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()"
  );
  params.headers.set("Cross-Origin-Opener-Policy", "same-origin");

  if (isAdmin || params.pathname.startsWith("/api/admin/")) {
    params.headers.set("Cache-Control", "no-store, max-age=0");
    params.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
}
