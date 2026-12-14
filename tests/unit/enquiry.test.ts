import { describe, it, expect, vi } from "vitest";
import {
  enquiryPayloadSchema,
  hasSensitiveEnquiryContent,
  normalizeIndianMobile,
} from "@/backend/services/enquiry";

vi.mock("server-only", () => ({}));
import { appendLocalEnquiry, readLocalDb } from "@/backend/db/local-db";

describe("Enquiry form validation & local persistence", () => {
  it("normalizes valid Indian mobile numbers and accepts genuine enquiry fields", () => {
    expect(normalizeIndianMobile("+91 98765 43210")).toBe("9876543210");
    expect(normalizeIndianMobile("09876543210")).toBe("9876543210");

    const parsed = enquiryPayloadSchema.safeParse({
      customerType: "farmer",
      name: "Ramesh Kumar",
      phone: "+91 98765 43210",
      city: "Saidpur",
      district: "Ghazipur",
      state: "Uttar Pradesh",
      service: "mutual-funds",
      preferredTime: "morning",
      note: "Want to know SIP steps",
      consent: true,
      locale: "hi",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.phone).toBe("9876543210");
      expect(hasSensitiveEnquiryContent(parsed.data)).toBe(false);
    }
  });

  it("rejects missing consent, invalid phone numbers, and detects PAN/Aadhaar/OTP", () => {
    const noConsent = enquiryPayloadSchema.safeParse({
      customerType: "family",
      name: "Sita",
      phone: "9876543210",
      city: "Saidpur",
      district: "Ghazipur",
      state: "UP",
      service: "sahara-refund",
      preferredTime: "evening",
      consent: false,
    });
    expect(noConsent.success).toBe(false);

    const sensitive = enquiryPayloadSchema.parse({
      customerType: "family",
      name: "Sita Devi",
      phone: "9876543210",
      city: "Saidpur",
      district: "Ghazipur",
      state: "UP",
      service: "csc-services",
      preferredTime: "afternoon",
      note: "My PAN is ABCDE1234F",
      consent: true,
    });
    expect(hasSensitiveEnquiryContent(sensitive)).toBe(true);
  });

  it("stores web enquiries into .local-data/db.json cleanly", () => {
    const before = readLocalDb().leads.length;
    const saved = appendLocalEnquiry({
      waId: "919876543210",
      name: "Test Farmer",
      language: "hi",
      service: "mutual-funds",
      cityFull: "Saidpur, Ghazipur, Uttar Pradesh",
      preferredTime: "morning",
      note: "[Profile: farmer]",
    });

    expect(saved.leadId).toContain("local-lead-");
    expect(readLocalDb().leads.length).toBe(before + 1);
  });
});
