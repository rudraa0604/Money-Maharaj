import { z } from "zod";
import { redactSensitiveText } from "@/backend/whatsapp/redact";

export const CUSTOMER_TYPES = [
  "family",
  "shopkeeper",
  "farmer",
  "senior_citizen",
  "salaried",
  "student",
  "other",
] as const;

export const ENQUIRY_SERVICES = [
  "share-market",
  "mutual-funds",
  "gold-silver",
  "health-insurance",
  "life-insurance",
  "general-insurance",
  "csc-services",
  "sahara-refund",
  "other",
] as const;

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export const enquiryPayloadSchema = z
  .object({
    customerType: z.enum(CUSTOMER_TYPES),
    name: z.string().trim().min(2).max(80),
    phone: z
      .string()
      .trim()
      .transform(normalizeIndianMobile)
      .refine((v) => /^[6-9]\d{9}$/.test(v), {
        message: "Valid 10-digit Indian mobile number required",
      }),
    city: z.string().trim().min(2).max(80),
    district: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    service: z.enum(ENQUIRY_SERVICES),
    preferredTime: z.enum(["morning", "afternoon", "evening"]),
    note: z.string().trim().max(300).optional().default(""),
    consent: z.literal(true),
    locale: z.enum(["hi", "en"]).default("hi"),
    website: z.string().max(100).optional().default(""),
  })
  .strict();

export type EnquiryPayload = z.infer<typeof enquiryPayloadSchema>;

export function hasSensitiveEnquiryContent(payload: EnquiryPayload): boolean {
  const combined = `${payload.name} ${payload.city} ${payload.district} ${payload.state} ${payload.note}`;
  return redactSensitiveText(combined).hadSensitiveData;
}
