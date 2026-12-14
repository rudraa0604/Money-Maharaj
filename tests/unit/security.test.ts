import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  applySecurityHeaders,
  buildContentSecurityPolicy,
} from "@/backend/services/security-headers";

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      walkSourceFiles(full, acc);
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry)) {
      acc.push(full);
    }
  }
  return acc;
}

describe("Phase 10 security hardening", () => {
  it("builds strict nonce CSP for pages and lock-down CSP for APIs", () => {
    const pageCsp = buildContentSecurityPolicy({
      nonce: "abc123==",
      isApi: false,
      isDev: false,
    });
    expect(pageCsp).toContain("script-src 'self' 'nonce-abc123==' 'strict-dynamic'");
    expect(pageCsp).toContain("frame-ancestors 'none'");
    expect(pageCsp).toContain("object-src 'none'");
    expect(pageCsp).not.toContain("'unsafe-eval'");

    const apiCsp = buildContentSecurityPolicy({
      nonce: "abc123==",
      isApi: true,
    });
    expect(apiCsp).toBe(
      "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
    );
  });

  it("applies required security headers and noindex/no-store on /admin", () => {
    const headers = new Headers();
    applySecurityHeaders({
      headers,
      nonce: "testnonce",
      pathname: "/admin/leads",
      isDev: false,
    });
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("Strict-Transport-Security")).toContain("max-age=63072000");
    expect(headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    expect(headers.get("Cache-Control")).toContain("no-store");
  });

  it("never uses dangerouslySetInnerHTML or eval in src/", () => {
    const files = walkSourceFiles(
      path.resolve(import.meta.dirname, "../../src")
    );
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      expect(content).not.toContain("dangerouslySetInnerHTML");
      expect(content).not.toMatch(/\beval\s*\(/);
    }
  });
});
