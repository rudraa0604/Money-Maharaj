import "server-only";
import { getServerEnv } from "@/backend/config/env";
import type { BotButton, BotListRow, OutgoingBotReply } from "./flow-types";

export type { BotButton, BotListRow };

async function postGraphMessage(payload: Record<string, unknown>): Promise<{
  ok: boolean;
  status: number;
  messageId?: string;
}> {
  const env = getServerEnv();
  if (!env.WHATSAPP_ACCESS_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    // Allow local/CI webhook verification without live Meta credentials.
    return { ok: true, status: 200 };
  }

  const endpoint = `https://graph.facebook.com/${env.WHATSAPP_GRAPH_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    // Never log phone numbers or message body.
    return { ok: false, status: response.status };
  }

  try {
    const json = (await response.json()) as {
      messages?: Array<{ id?: string }>;
    };
    return {
      ok: true,
      status: response.status,
      messageId: json.messages?.[0]?.id,
    };
  } catch {
    return { ok: true, status: response.status };
  }
}

export async function sendText(toWaId: string, body: string) {
  return postGraphMessage({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: toWaId,
    type: "text",
    text: { preview_url: false, body },
  });
}

export async function sendButtons(
  toWaId: string,
  bodyText: string,
  buttons: BotButton[]
) {
  return postGraphMessage({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: toWaId,
    type: "interactive",
    interactive: {
      type: "button",
      body: { text: bodyText },
      action: {
        buttons: buttons.slice(0, 3).map((btn) => ({
          type: "reply",
          reply: { id: btn.id, title: btn.title.slice(0, 20) },
        })),
      },
    },
  });
}

export async function sendList(
  toWaId: string,
  params: {
    body: string;
    buttonText: string;
    sectionTitle: string;
    rows: BotListRow[];
  }
) {
  return postGraphMessage({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: toWaId,
    type: "interactive",
    interactive: {
      type: "list",
      body: { text: params.body },
      action: {
        button: params.buttonText.slice(0, 20),
        sections: [
          {
            title: params.sectionTitle.slice(0, 24),
            rows: params.rows.slice(0, 10).map((row) => ({
              id: row.id,
              title: row.title.slice(0, 24),
              ...(row.description
                ? { description: row.description.slice(0, 72) }
                : {}),
            })),
          },
        ],
      },
    },
  });
}

export async function sendBotReplies(
  toWaId: string,
  replies: OutgoingBotReply[]
): Promise<void> {
  for (const reply of replies) {
    if (reply.type === "text") {
      await sendText(toWaId, reply.text);
    } else if (reply.type === "buttons") {
      await sendButtons(toWaId, reply.text, reply.buttons);
    } else {
      await sendList(toWaId, reply);
    }
  }
}
