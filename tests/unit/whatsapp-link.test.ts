import { describe, it, expect } from "vitest";
import { buildWhatsAppLink } from "@/frontend/lib/whatsapp-link";

describe("buildWhatsAppLink", () => {
  it("builds a Hindi link with the configured number and encoded service name", () => {
    const link = buildWhatsAppLink({
      locale: "hi",
      serviceName: "म्यूचुअल फंड",
    });
    expect(link.startsWith("https://wa.me/917570894518?text=")).toBe(true);
    const decoded = decodeURIComponent(link.split("?text=")[1]);
    expect(decoded).toContain("नमस्ते मनी महाराज");
    expect(decoded).toContain("म्यूचुअल फंड");
  });

  it("builds an English link with default text when no service is provided", () => {
    const link = buildWhatsAppLink({ locale: "en" });
    expect(link.startsWith("https://wa.me/917570894518?text=")).toBe(true);
    const decoded = decodeURIComponent(link.split("?text=")[1]);
    expect(decoded).toContain("Hello Money Maharaj");
  });
});
