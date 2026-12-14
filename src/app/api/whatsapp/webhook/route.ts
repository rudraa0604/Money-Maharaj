import { NextResponse } from "next/server";
import { z } from "zod";
import { ENABLE_WHATSAPP_BOT } from "@/config/theme";
import { requireServerEnv } from "@/backend/config/env";
import { checkRateLimit } from "@/backend/services/ratelimit";
import { createServiceRoleClient } from "@/backend/db/supabase/server";
import { appendMediaNoteToLatestLead, upsertWhatsAppLead } from "@/backend/services/leads";
import { sendBotReplies } from "@/backend/whatsapp/client";
import {
  processBotEvent,
  type BotSessionData,
  type BotState,
} from "@/backend/whatsapp/flow";
import { verifyHubToken, verifyWhatsAppSignature } from "@/backend/whatsapp/verify";
import type { Locale } from "@/config/site";

const MAX_WEBHOOK_BYTES = 256 * 1024; // 256 KB

const incomingMessageSchema = z.object({
  from: z.string().regex(/^[0-9]{8,15}$/),
  id: z.string().min(1).max(160),
  type: z.string(),
  text: z.object({ body: z.string().max(4096) }).optional(),
  interactive: z
    .object({
      type: z.string().optional(),
      button_reply: z
        .object({ id: z.string().max(100), title: z.string().optional() })
        .optional(),
      list_reply: z
        .object({ id: z.string().max(100), title: z.string().optional() })
        .optional(),
    })
    .optional(),
});

const webhookPayloadSchema = z.object({
  object: z.literal("whatsapp_business_account"),
  entry: z
    .array(
      z.object({
        changes: z
          .array(
            z.object({
              value: z.object({
                contacts: z
                  .array(
                    z.object({
                      wa_id: z.string().optional(),
                      profile: z.object({ name: z.string().optional() }).optional(),
                    })
                  )
                  .optional(),
                messages: z.array(incomingMessageSchema).optional(),
              }),
            })
          )
          .optional(),
      })
    )
    .optional(),
});

const ALLOWED_MSG_TYPES = new Set([
  "text",
  "interactive",
  "image",
  "audio",
  "document",
]);

export async function GET(request: Request) {
  if (!ENABLE_WHATSAPP_BOT) {
    return NextResponse.json(
      { ok: false, disabled: true, message: "WhatsApp bot automation paused" },
      { status: 410 }
    );
  }
  try {
    const env = requireServerEnv("WHATSAPP_VERIFY_TOKEN");
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("hub.mode");
    const token = searchParams.get("hub.verify_token");
    const challenge = searchParams.get("hub.challenge");

    if (
      mode === "subscribe" &&
      challenge &&
      verifyHubToken(token, env.WHATSAPP_VERIFY_TOKEN)
    ) {
      return new Response(challenge, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    return new Response("Forbidden", { status: 403 });
  } catch {
    return new Response("Webhook unavailable", { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!ENABLE_WHATSAPP_BOT) {
    return NextResponse.json(
      { ok: false, disabled: true, message: "WhatsApp bot automation paused" },
      { status: 410 }
    );
  }
  try {
    const env = requireServerEnv(
      "WHATSAPP_APP_SECRET",
      "NEXT_PUBLIC_SUPABASE_URL",
      "SUPABASE_SERVICE_ROLE_KEY"
    );

    const declaredLength = Number(request.headers.get("content-length") ?? "0");
    if (declaredLength > MAX_WEBHOOK_BYTES) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_WEBHOOK_BYTES) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const signature = request.headers.get("x-hub-signature-256");
    if (!verifyWhatsAppSignature(rawBody, signature, env.WHATSAPP_APP_SECRET)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const parsed = webhookPayloadSchema.safeParse(parsedJson);
    if (!parsed.success) {
      // Ignore unrecognized Meta event shapes cleanly after signature verification.
      return NextResponse.json({ ok: true, ignored: true }, { status: 200 });
    }

    const supabase = createServiceRoleClient();

    for (const entry of parsed.data.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change.value;
        const incomingList = value.messages ?? [];
        const profileName = value.contacts?.[0]?.profile?.name?.slice(0, 80);

        for (const msg of incomingList) {
          if (!ALLOWED_MSG_TYPES.has(msg.type)) {
            continue;
          }

          const waId = msg.from;
          const rate = await checkRateLimit({
            namespace: "wa_msg",
            identifier: waId,
            limit: 30,
            windowSeconds: 600,
          });
          if (!rate.allowed) {
            continue;
          }

          // Ensure contact row exists
          const { data: existingContact } = await supabase
            .from("contacts")
            .select("id, language, opted_out, name")
            .eq("wa_id", waId)
            .maybeSingle();

          let contactId = existingContact?.id as string | undefined;
          let contactLang = (existingContact?.language ?? "hi") as Locale;
          let optedOut = Boolean(existingContact?.opted_out);

          if (!contactId) {
            const { data: createdContact, error: contactErr } = await supabase
              .from("contacts")
              .insert({
                wa_id: waId,
                name: profileName ?? null,
                language: "hi",
                last_message_at: new Date().toISOString(),
              })
              .select("id, language, opted_out")
              .single();

            if (contactErr || !createdContact) {
              continue;
            }
            contactId = createdContact.id as string;
            contactLang = createdContact.language as Locale;
            optedOut = Boolean(createdContact.opted_out);
          }

          const rawText =
            msg.text?.body ??
            msg.interactive?.button_reply?.title ??
            msg.interactive?.list_reply?.title ??
            "";
          const interactiveId =
            msg.interactive?.button_reply?.id ??
            msg.interactive?.list_reply?.id;

          // Load or initialize bot session
          const { data: sessionRow } = await supabase
            .from("bot_sessions")
            .select("state, data, invalid_count, updated_at")
            .eq("contact_id", contactId)
            .maybeSingle();

          const flowResult = processBotEvent({
            state: (sessionRow?.state ?? "start") as BotState,
            data: (sessionRow?.data ?? {}) as BotSessionData,
            invalidCount: Number(sessionRow?.invalid_count ?? 0),
            language: contactLang,
            optedOut,
            sessionUpdatedAt: sessionRow?.updated_at
              ? new Date(sessionRow.updated_at as string)
              : new Date(),
            msgType: msg.type as
              | "text"
              | "interactive"
              | "image"
              | "audio"
              | "document",
            text: rawText,
            interactiveId,
          });

          // Deduplicate incoming message by wa_message_id (unique constraint)
          const { error: msgInsertErr } = await supabase
            .from("messages")
            .insert({
              contact_id: contactId,
              wa_message_id: msg.id,
              direction: "in",
              msg_type: msg.type,
              body: flowResult.redactedText || `[${msg.type}]`,
            });

          if (msgInsertErr) {
            if (msgInsertErr.code === "23505") {
              // Already processed this Meta message ID.
              continue;
            }
            continue;
          }

          const nowIso = new Date().toISOString();

          // Update contact metadata
          await supabase
            .from("contacts")
            .update({
              language: flowResult.nextLanguage,
              opted_out: flowResult.nextOptedOut,
              last_message_at: nowIso,
              ...(flowResult.saveLead
                ? {
                    consent_at: nowIso,
                    name: flowResult.saveLead.name,
                  }
                : {}),
            })
            .eq("id", contactId);

          // Upsert bot session
          await supabase.from("bot_sessions").upsert({
            contact_id: contactId,
            state: flowResult.nextState,
            data: flowResult.nextData,
            invalid_count: flowResult.nextInvalidCount,
            updated_at: nowIso,
          });

          if (flowResult.saveLead) {
            await upsertWhatsAppLead(supabase, {
              contactId,
              service: flowResult.saveLead.service,
              intent: flowResult.saveLead.intent,
              name: flowResult.saveLead.name,
              city: flowResult.saveLead.city,
              preferredTime: flowResult.saveLead.preferredTime,
            });
          }

          if (flowResult.addMediaNote) {
            await appendMediaNoteToLatestLead(supabase, contactId, msg.type);
          }

          if (!flowResult.ignored && flowResult.replies.length > 0) {
            await sendBotReplies(waId, flowResult.replies);

            for (const reply of flowResult.replies) {
              const summaryText =
                reply.type === "text"
                  ? reply.text
                  : reply.type === "buttons"
                    ? reply.text
                    : reply.body;
              await supabase.from("messages").insert({
                contact_id: contactId,
                direction: "out",
                msg_type: reply.type,
                body: summaryText,
              });
            }
          }
        }
      }
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    // Log only non-PII status so phone numbers and bodies never hit logs.
    console.error("[whatsapp-webhook] request processing error");
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
