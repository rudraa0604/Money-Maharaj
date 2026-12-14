import { NextResponse } from "next/server";
import { getServerEnv } from "@/backend/config/env";
import { appendLocalEnquiry } from "@/backend/db/local-db";
import { createServiceRoleClient } from "@/backend/db/supabase/server";
import {
  enquiryPayloadSchema,
  hasSensitiveEnquiryContent,
} from "@/backend/services/enquiry";
import { logSafeError } from "@/backend/services/logger";
import { checkRateLimit } from "@/backend/services/ratelimit";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("x-real-ip")?.trim() ?? "unknown";
}

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > 4096) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const rawText = await request.text();
    if (rawText.length > 4096) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    let json: unknown;
    try {
      json = JSON.parse(rawText);
    } catch {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const parsed = enquiryPayloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check all required details and consent." },
        { status: 400 }
      );
    }

    // Honeypot check: silently ignore automated spam submissions
    if (parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    // Reject PAN, Aadhaar, OTP, password, or card numbers
    if (hasSensitiveEnquiryContent(parsed.data)) {
      return NextResponse.json(
        {
          error:
            "Please do not enter PAN, Aadhaar, OTP, password, or card details.",
        },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const rate = await checkRateLimit({
      namespace: "web_enquiry",
      identifier: ip,
      limit: 15,
      windowSeconds: 900,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    const data = parsed.data;
    const waId = `91${data.phone}`;
    const cityFull = `${data.city}, ${data.district}, ${data.state}`.slice(0, 120);
    const combinedNote = `[Profile: ${data.customerType}]${
      data.note ? ` ${data.note}` : ""
    }`.slice(0, 500);

    const env = getServerEnv();
    if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      const saved = appendLocalEnquiry({
        waId,
        name: data.name,
        language: data.locale,
        service: data.service,
        cityFull,
        preferredTime: data.preferredTime,
        note: combinedNote,
      });

      return NextResponse.json(
        {
          ok: true,
          leadId: saved.leadId,
          storage: "local",
        },
        { status: 201 }
      );
    }

    const supabase = createServiceRoleClient();
    const nowIso = new Date().toISOString();

    const { data: contactRow, error: contactErr } = await supabase
      .from("contacts")
      .upsert(
        {
          wa_id: waId,
          name: data.name,
          language: data.locale,
          consent_at: nowIso,
          last_message_at: nowIso,
        },
        { onConflict: "wa_id" }
      )
      .select("id")
      .single();

    if (contactErr || !contactRow) {
      logSafeError("enquiry-contact", contactErr?.message ?? "contact upsert failed");
      return NextResponse.json(
        { error: "Unable to save enquiry right now." },
        { status: 500 }
      );
    }

    const { data: leadRow, error: leadErr } = await supabase
      .from("leads")
      .insert({
        contact_id: contactRow.id,
        service: data.service,
        intent: "call_back",
        name: data.name,
        city: cityFull,
        preferred_time: data.preferredTime,
        note: combinedNote,
        status: "new",
        source: "web_enquiry",
      })
      .select("id")
      .single();

    if (leadErr || !leadRow) {
      logSafeError("enquiry-lead", leadErr?.message ?? "lead insert failed");
      return NextResponse.json(
        { error: "Unable to save enquiry right now." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        leadId: leadRow.id,
        storage: "supabase",
      },
      { status: 201 }
    );
  } catch (err) {
    logSafeError("enquiry-route", err);
    return NextResponse.json(
      { error: "Unable to save enquiry right now." },
      { status: 500 }
    );
  }
}
