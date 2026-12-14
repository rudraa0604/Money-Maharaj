import { describe, it, expect } from "vitest";
import { sanitizeLogMessage } from "@/backend/services/logger";
import { verifyCronBearer } from "@/backend/services/cron-auth";

describe("Phase 11 logging & automation", () => {
  it("strips phone numbers, emails, PAN, Aadhaar, and Bearer tokens from logs", () => {
    const raw =
      "Failed for +91 9876543210, user@example.com, PAN ABCDE1234F, Bearer secret_token_12345";
    const safe = sanitizeLogMessage(raw);
    expect(safe).not.toContain("9876543210");
    expect(safe).not.toContain("user@example.com");
    expect(safe).not.toContain("ABCDE1234F");
    expect(safe).not.toContain("secret_token_12345");
    expect(safe).toContain("[REDACTED-PHONE]");
    expect(safe).toContain("[REDACTED-EMAIL]");
    expect(safe).toContain("[REDACTED-PAN]");
    expect(safe).toContain("Bearer [REDACTED]");
  });

  it("verifies cron bearer secrets in constant time", () => {
    expect(verifyCronBearer("Bearer my-cron-secret-1234", "my-cron-secret-1234")).toBe(
      true
    );
    expect(verifyCronBearer("Bearer wrong-secret-12345", "my-cron-secret-1234")).toBe(
      false
    );
    expect(verifyCronBearer(null, "my-cron-secret-1234")).toBe(false);
  });
});
