#!/usr/bin/env node
/**
 * Local WhatsApp webhook simulator.
 * Sends signed fake Meta Cloud API events to http://localhost:3000/api/whatsapp/webhook
 * without needing live Meta credentials.
 *
 * Usage (set WHATSAPP_APP_SECRET in env if overriding default):
 *   node scripts/test-webhook.mjs
 */
import { createHmac } from "node:crypto";

const endpoint =
  process.env.WEBHOOK_URL ?? "http://localhost:3000/api/whatsapp/webhook";
const appSecret = process.env.WHATSAPP_APP_SECRET ?? "local-dev-secret";
const waId = process.env.TEST_WA_ID ?? "919999999999";

async function sendFakeMessage(stepName, message) {
  const payload = {
    object: "whatsapp_business_account",
    entry: [
      {
        changes: [
          {
            value: {
              contacts: [
                {
                  wa_id: waId,
                  profile: { name: "Test Customer" },
                },
              ],
              messages: [
                {
                  from: waId,
                  id: `wamid.local.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`,
                  ...message,
                },
              ],
            },
          },
        ],
      },
    ],
  };

  const rawBody = JSON.stringify(payload);
  const sig = `sha256=${createHmac("sha256", appSecret).update(rawBody).digest("hex")}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Hub-Signature-256": sig,
    },
    body: rawBody,
  });

  const text = await res.text();
  console.log(`[${stepName}] HTTP ${res.status} -> ${text}`);
}

async function main() {
  await sendFakeMessage("1. Hello", {
    type: "text",
    text: { body: "Namaste" },
  });
  await sendFakeMessage("2. Choose English", {
    type: "interactive",
    interactive: { button_reply: { id: "lang_en", title: "English" } },
  });
  await sendFakeMessage("3. Choose Mutual Funds", {
    type: "interactive",
    interactive: { list_reply: { id: "svc_mutual-funds", title: "Mutual Funds" } },
  });
  await sendFakeMessage("4. Talk to Expert", {
    type: "interactive",
    interactive: { button_reply: { id: "action_talk_expert", title: "Talk to expert" } },
  });
  await sendFakeMessage("5. Name", {
    type: "text",
    text: { body: "Ramesh Kumar" },
  });
  await sendFakeMessage("6. City", {
    type: "text",
    text: { body: "Saidpur" },
  });
  await sendFakeMessage("7. Time Morning", {
    type: "interactive",
    interactive: { button_reply: { id: "time_morning", title: "Morning" } },
  });
  await sendFakeMessage("8. Intent Ready", {
    type: "interactive",
    interactive: { button_reply: { id: "intent_ready_to_start", title: "Ready to start" } },
  });
  await sendFakeMessage("9. Consent Yes", {
    type: "interactive",
    interactive: { button_reply: { id: "consent_yes", title: "Yes" } },
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
