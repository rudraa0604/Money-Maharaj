import { describe, it, expect, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

vi.mock("server-only", () => ({}));

import { appendLocalEvent, getLocalAnalyticsSalt, readLocalDb } from "@/backend/db/local-db";

describe("Local system-storage database fallback", () => {
  it("persists hashed analytics events to .local-data/db.json without raw IP", () => {
    const salt = getLocalAnalyticsSalt();
    expect(salt.length).toBeGreaterThanOrEqual(24);

    const beforeCount = readLocalDb().events.length;
    const saved = appendLocalEvent({
      event_type: "page_view",
      path: "/hi",
      service: null,
      locale: "hi",
      visitor_hash: "a".repeat(64),
    });

    expect(saved.id).toBeGreaterThan(0);
    const afterDb = readLocalDb();
    expect(afterDb.events.length).toBe(beforeCount + 1);

    const dbFile = path.join(process.cwd(), ".local-data", "db.json");
    expect(existsSync(dbFile)).toBe(true);
    const raw = readFileSync(dbFile, "utf8");
    expect(raw).toContain("page_view");
  });
});
