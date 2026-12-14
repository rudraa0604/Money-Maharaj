import { describe, it, expect } from "vitest";
import {
  signWhatsAppPayload,
  verifyHubToken,
  verifyWhatsAppSignature,
} from "@/backend/whatsapp/verify";
import { redactSensitiveText } from "@/backend/whatsapp/redact";
import { processBotEvent } from "@/backend/whatsapp/flow";
import { BOT_IDS } from "@/backend/whatsapp/messages";

describe("WhatsApp webhook signature & token verification", () => {
  it("accepts a valid X-Hub-Signature-256 and rejects tampered payloads", () => {
    const secret = "test-app-secret-123";
    const raw = JSON.stringify({ object: "whatsapp_business_account", entry: [] });
    const sig = signWhatsAppPayload(raw, secret);

    expect(verifyWhatsAppSignature(raw, sig, secret)).toBe(true);
    expect(verifyWhatsAppSignature(`${raw} `, sig, secret)).toBe(false);
    expect(verifyWhatsAppSignature(raw, "sha256=deadbeef", secret)).toBe(false);
    expect(verifyWhatsAppSignature(raw, undefined, secret)).toBe(false);
  });

  it("validates hub verify tokens in constant time", () => {
    expect(verifyHubToken("verify-xyz", "verify-xyz")).toBe(true);
    expect(verifyHubToken("verify-abc", "verify-xyz")).toBe(false);
    expect(verifyHubToken(null, "verify-xyz")).toBe(false);
  });
});

describe("WhatsApp PII redaction", () => {
  it("redacts PAN, Aadhaar, card numbers, and OTP/PIN tokens", () => {
    const sample =
      "My PAN is ABCDE1234F, Aadhaar 2345 6789 0123, card 4111-2222-3333-4444 and OTP 889911";
    const result = redactSensitiveText(sample);
    expect(result.hadSensitiveData).toBe(true);
    expect(result.redacted).not.toContain("ABCDE1234F");
    expect(result.redacted).not.toContain("2345 6789 0123");
    expect(result.redacted).not.toContain("4111-2222-3333-4444");
    expect(result.redacted).not.toContain("889911");
    expect(result.redacted).toContain("[REDACTED-PAN]");
    expect(result.redacted).toContain("[REDACTED-AADHAAR]");
    expect(result.redacted).toContain("[REDACTED-CARD]");
  });

  it("leaves normal customer names and cities untouched", () => {
    const result = redactSensitiveText("Ramesh Kumar from Saidpur Ghazipur");
    expect(result.hadSensitiveData).toBe(false);
    expect(result.redacted).toBe("Ramesh Kumar from Saidpur Ghazipur");
  });
});

describe("WhatsApp bot state machine flow", () => {
  const baseDate = new Date("2026-12-14T06:00:00.000Z"); // 11:30 IST Monday (working hours)

  it("walks through full happy path with consent and creates lead payload", () => {
    const s1 = processBotEvent({
      state: "start",
      data: {},
      invalidCount: 0,
      language: "hi",
      optedOut: false,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "text",
      text: "Hi",
    });
    expect(s1.nextState).toBe("language");

    const s2 = processBotEvent({
      state: s1.nextState,
      data: s1.nextData,
      invalidCount: s1.nextInvalidCount,
      language: s1.nextLanguage,
      optedOut: s1.nextOptedOut,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "interactive",
      interactiveId: BOT_IDS.LANG_EN,
    });
    expect(s2.nextState).toBe("menu");
    expect(s2.nextLanguage).toBe("en");

    const s3 = processBotEvent({
      state: s2.nextState,
      data: s2.nextData,
      invalidCount: s2.nextInvalidCount,
      language: s2.nextLanguage,
      optedOut: s2.nextOptedOut,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "interactive",
      interactiveId: "svc_sahara-refund",
    });
    expect(s3.nextState).toBe("service_info");
    expect(s3.nextData.service).toBe("sahara-refund");
    expect(JSON.stringify(s3.replies)).toContain("CRCS-Sahara Refund");
    expect(JSON.stringify(s3.replies)).toContain("free");

    const s4 = processBotEvent({
      state: s3.nextState,
      data: s3.nextData,
      invalidCount: s3.nextInvalidCount,
      language: s3.nextLanguage,
      optedOut: s3.nextOptedOut,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "interactive",
      interactiveId: BOT_IDS.TALK_EXPERT,
    });
    expect(s4.nextState).toBe("ask_name");

    const s5 = processBotEvent({
      state: s4.nextState,
      data: s4.nextData,
      invalidCount: s4.nextInvalidCount,
      language: s4.nextLanguage,
      optedOut: s4.nextOptedOut,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "text",
      text: "Sita Devi",
    });
    expect(s5.nextState).toBe("ask_city");

    const s6 = processBotEvent({
      state: s5.nextState,
      data: s5.nextData,
      invalidCount: s5.nextInvalidCount,
      language: s5.nextLanguage,
      optedOut: s5.nextOptedOut,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "text",
      text: "Saidpur",
    });
    expect(s6.nextState).toBe("ask_time");

    const s7 = processBotEvent({
      state: s6.nextState,
      data: s6.nextData,
      invalidCount: s6.nextInvalidCount,
      language: s6.nextLanguage,
      optedOut: s6.nextOptedOut,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "interactive",
      interactiveId: BOT_IDS.TIME_MORNING,
    });
    expect(s7.nextState).toBe("ask_intent");

    const s8 = processBotEvent({
      state: s7.nextState,
      data: s7.nextData,
      invalidCount: s7.nextInvalidCount,
      language: s7.nextLanguage,
      optedOut: s7.nextOptedOut,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "interactive",
      interactiveId: BOT_IDS.INTENT_READY,
    });
    expect(s8.nextState).toBe("ask_consent");

    const s9 = processBotEvent({
      state: s8.nextState,
      data: s8.nextData,
      invalidCount: s8.nextInvalidCount,
      language: s8.nextLanguage,
      optedOut: s8.nextOptedOut,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "interactive",
      interactiveId: BOT_IDS.CONSENT_YES,
    });
    expect(s9.nextState).toBe("done");
    expect(s9.saveLead).toEqual({
      service: "sahara-refund",
      name: "Sita Devi",
      city: "Saidpur",
      preferredTime: "morning",
      intent: "ready_to_start",
    });
  });

  it("does not save a lead when consent is declined", () => {
    const out = processBotEvent({
      state: "ask_consent",
      data: {
        service: "mutual-funds",
        name: "Ramesh",
        city: "Ghazipur",
        preferredTime: "evening",
        intent: "know_more",
      },
      invalidCount: 0,
      language: "hi",
      optedOut: false,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "interactive",
      interactiveId: BOT_IDS.CONSENT_NO,
    });
    expect(out.nextState).toBe("done");
    expect(out.saveLead).toBeUndefined();
  });

  it("blocks sensitive data in ask_name and warns without advancing", () => {
    const out = processBotEvent({
      state: "ask_name",
      data: { service: "csc-services" },
      invalidCount: 0,
      language: "en",
      optedOut: false,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "text",
      text: "ABCDE1234F",
    });
    expect(out.hadSensitiveData).toBe(true);
    expect(out.nextState).toBe("ask_name");
    expect(out.nextData.name).toBeUndefined();
    expect(out.redactedText).toBe("[REDACTED-PAN]");
  });

  it("respects opt-out until customer sends start", () => {
    const stopped = processBotEvent({
      state: "menu",
      data: {},
      invalidCount: 0,
      language: "hi",
      optedOut: false,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "text",
      text: "बंद",
    });
    expect(stopped.nextOptedOut).toBe(true);

    const ignored = processBotEvent({
      state: "start",
      data: {},
      invalidCount: 0,
      language: "hi",
      optedOut: true,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "text",
      text: "hello",
    });
    expect(ignored.ignored).toBe(true);
    expect(ignored.replies).toHaveLength(0);

    const resumed = processBotEvent({
      state: "start",
      data: {},
      invalidCount: 0,
      language: "hi",
      optedOut: true,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "text",
      text: "START",
    });
    expect(resumed.ignored).toBe(false);
    expect(resumed.nextOptedOut).toBe(false);
    expect(resumed.nextState).toBe("language");
  });

  it("returns to main menu after 3 invalid inputs and resets after 24h timeout", () => {
    const inv1 = processBotEvent({
      state: "ask_time",
      data: { service: "life-insurance", name: "A", city: "B" },
      invalidCount: 2,
      language: "en",
      optedOut: false,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "text",
      text: "xyz",
    });
    expect(inv1.nextState).toBe("menu");
    expect(inv1.nextInvalidCount).toBe(0);

    const expired = processBotEvent({
      state: "ask_city",
      data: { service: "gold-silver", name: "A" },
      invalidCount: 0,
      language: "en",
      optedOut: false,
      sessionUpdatedAt: baseDate,
      now: new Date(baseDate.getTime() + 25 * 60 * 60 * 1000),
      msgType: "text",
      text: "Hello",
    });
    expect(expired.nextState).toBe("language");
    expect(expired.nextData).toEqual({});
  });

  it("flags media messages with addMediaNote and polite prompt", () => {
    const out = processBotEvent({
      state: "menu",
      data: {},
      invalidCount: 0,
      language: "en",
      optedOut: false,
      sessionUpdatedAt: baseDate,
      now: baseDate,
      msgType: "audio",
    });
    expect(out.addMediaNote).toBe(true);
    expect(out.replies[0]).toEqual({
      type: "text",
      text: "Please type your message. Our expert will also call you.",
    });
  });
});
