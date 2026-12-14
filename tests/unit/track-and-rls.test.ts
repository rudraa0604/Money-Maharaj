import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";
import {
  computeVisitorHash,
  isBotUserAgent,
  trackPayloadSchema,
} from "@/backend/services/track";

const TABLES = [
  "profiles",
  "contacts",
  "leads",
  "lead_notes",
  "messages",
  "bot_sessions",
  "events",
  "audit_log",
] as const;

describe("Phase 7 tracking & RLS guarantees", () => {
  it("validates track payloads strictly and rejects unknown fields", () => {
    const valid = trackPayloadSchema.safeParse({
      type: "whatsapp_click",
      path: "/hi/services/mutual-funds",
      service: "mutual-funds",
      locale: "hi",
    });
    expect(valid.success).toBe(true);

    const extraField = trackPayloadSchema.safeParse({
      type: "page_view",
      path: "/en",
      locale: "en",
      ip: "1.2.3.4",
    });
    expect(extraField.success).toBe(false);

    const badPath = trackPayloadSchema.safeParse({
      type: "page_view",
      path: "/".repeat(205),
      locale: "en",
    });
    expect(badPath.success).toBe(false);
  });

  it("filters bots and computes daily salted visitor hashes without raw IP", () => {
    expect(isBotUserAgent("Googlebot/2.1 (+http://www.google.com/bot.html)")).toBe(
      true
    );
    expect(isBotUserAgent("curl/8.0")).toBe(true);
    expect(
      isBotUserAgent(
        "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36"
      )
    ).toBe(false);

    const ip = "203.0.113.42";
    const hashDay1 = computeVisitorHash({
      ip,
      userAgent: "Mozilla/5.0 Chrome/120",
      salt: "test-salt-1234567890",
      dateUtc: "2026-12-13",
    });
    const hashDay2 = computeVisitorHash({
      ip,
      userAgent: "Mozilla/5.0 Chrome/120",
      salt: "test-salt-1234567890",
      dateUtc: "2026-12-14",
    });
    expect(hashDay1).toHaveLength(64);
    expect(hashDay1).not.toContain(ip);
    expect(hashDay1).not.toBe(hashDay2);
  });

  it("enforces RLS and revokes anon privileges on all 8 tables in 001_init.sql", () => {
    const sql = readFileSync(
      path.resolve(import.meta.dirname, "../../supabase/migrations/001_init.sql"),
      "utf8"
    );
    for (const table of TABLES) {
      expect(sql).toMatch(
        new RegExp(`alter table public\\.${table}\\s+enable row level security`, "i")
      );
    }
    expect(sql).toMatch(/revoke all on all tables in schema public from anon/i);
    // bot_sessions must have no client-facing RLS policy
    expect(sql).not.toMatch(/create policy .* on public\.bot_sessions/i);
  });

  it("ensures server.ts and user.ts import server-only", () => {
    const serverSrc = readFileSync(
      path.resolve(import.meta.dirname, "../../src/backend/db/supabase/server.ts"),
      "utf8"
    );
    const userSrc = readFileSync(
      path.resolve(import.meta.dirname, "../../src/backend/db/supabase/user.ts"),
      "utf8"
    );
    expect(serverSrc).toContain('import "server-only"');
    expect(userSrc).toContain('import "server-only"');
  });

  it("blocks logged-out anon reads across every table when Supabase env is configured", async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      // Live integration runs once the owner populates .env.local; SQL RLS assertions above still guard schema.
      return;
    }

    const anon = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    for (const table of TABLES) {
      const { data, error } = await anon.from(table).select("*").limit(1);
      expect(error).not.toBeNull();
      expect(data).toBeNull();
    }
  });
});
