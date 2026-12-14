import { describe, it, expect } from "vitest";
import { siteConfig } from "@/config/site";
import { servicesConfig, getServiceBySlug } from "@/config/services";

describe("Phase 1 site & services configuration", () => {
  it("contains exact Money Maharaj brand and contact info", () => {
    expect(siteConfig.brandName).toBe("Money Maharaj");
    expect(siteConfig.legalName).toBe(
      "Complete Capital Market Consultancy Services"
    );
    expect(siteConfig.contact.whatsappDigits).toBe("917570894518");
    expect(siteConfig.defaultLocale).toBe("hi");
    expect(siteConfig.locales).toEqual(["hi", "en"]);
    expect(new URL(siteConfig.address.mapUrl).hostname).toBe("maps.app.goo.gl");
    expect(new URL(siteConfig.contact.whatsappChannelUrl).hostname).toBe(
      "whatsapp.com"
    );
  });

  it("defines all 8 required services with unique slugs and 3D objects", () => {
    expect(servicesConfig).toHaveLength(8);
    const slugs = servicesConfig.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(8);
    expect(getServiceBySlug("sahara-refund")?.object3dId).toBe("claim-shield");
    expect(getServiceBySlug("non-existent")).toBeUndefined();
  });
});
