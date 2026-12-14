# WhatsApp Bot (no AI, menu based, 24/7)

Runs inside the Next.js app as a webhook on the server. Uses the official **WhatsApp Business Cloud API** (Meta). Hindi + English. Number: +91 75708 94518 (see SETUP_GUIDE.md about moving this number to the API).

## Files
```
src/app/api/whatsapp/webhook/route.ts    GET = Meta verify handshake, POST = incoming events
src/lib/whatsapp/client.ts               sendText, sendButtons, sendList (Graph API; version from env)
src/lib/whatsapp/verify.ts               X-Hub-Signature-256 check (HMAC SHA256, timing-safe)
src/lib/whatsapp/flow.ts                 state machine (pure functions, unit-tested)
src/lib/whatsapp/messages.ts             all bot text in hi + en
src/lib/whatsapp/redact.ts               removes PAN, Aadhaar, card numbers from stored text
src/lib/leads.ts                         create/update lead, dedupe
```

## Webhook rules (security first)
1. GET: check `hub.verify_token` equals `WHATSAPP_VERIFY_TOKEN`, return `hub.challenge`.
2. POST: read the RAW body, verify `X-Hub-Signature-256` with `WHATSAPP_APP_SECRET` (timing-safe). If wrong, return 401 and stop.
3. Max body size 256 KB. Accept only `object = whatsapp_business_account` and message types text, interactive (button/list reply), image, audio, document. Ignore everything else.
4. Ignore duplicates: insert `messages.wa_message_id` (unique). If it already exists, return 200 and do nothing.
5. Return 200 fast (Meta retries on slow or failed replies). Keep processing under a few seconds.
6. Rate limit per `wa_id`: max 30 messages per 10 minutes (Upstash ratelimit free tier, or a small DB counter). Above that, ignore silently.
7. Never log message bodies or phone numbers in plain logs. Log ids only.
8. Access token and app secret only from server env. Never sent to the browser.

## Conversation flow
States: `start → language → menu → service_info → ask_name → ask_city → ask_time → ask_intent → ask_consent → done`.

1. **Any first message** → welcome in Hindi and English with 2 buttons: `हिंदी` / `English`. Save language on the contact.
2. **Main menu** (WhatsApp list message, 10 rows max): the 8 services + "Talk to our expert" + "Change language".
3. **Service info**: 2 to 3 safe lines about the service (text from design.md, no return promises) + buttons `Talk to expert` and `Main menu`.
4. **Talk to expert** collects, one question at a time:
   - name (text) → city or village (text) → best time to call (buttons: Morning / Afternoon / Evening) → what do you want (buttons: Know more / Ready to start / Call me back).
5. **Consent**: "May we save these details and contact you on this number? [Yes] [No]". Only on Yes: set `contacts.consent_at`, create the lead. On No: end politely, store nothing but the contact row.
6. **Done**: summary + "Our expert will contact you in working hours." If outside working hours (config: Mon to Sat 10:00 to 19:00 IST, TODO confirm), say "next working time". Then button `Main menu`.
7. **Duplicate protection**: same contact + same service within 24 hours updates the existing lead (adds a note), does not create a new one.
8. **Safety line in the done message** (both languages): "Never share OTP, password, PIN, or card details on WhatsApp. Our team will not ask for them here."
9. **Never ask** for PAN, Aadhaar, bank, card, OTP, password. If the user types something that looks like one, do not store it (redact) and reply with the safety line.
10. **Commands** (any state, case-insensitive, Hindi or English): `menu / मेनू`, `expert / agent / एजेंट`, `hindi / हिंदी`, `english`, `stop / बंद`. `stop` sets `opted_out = true` and the bot never messages again until the user writes `start`.
11. **Wrong input**: repeat the current question once. After 3 wrong inputs, show the main menu.
12. **Voice, image, document**: reply "Please type your message. Our expert will also call you." and add a note to the lead.
13. **Session timeout**: after 24 hours of silence, reset the session to `start`.

## Sahara refund wording in the bot
"We help you fill the claim form on the official government CRCS-Sahara Refund portal. The government claim is free. Our team will tell you our service charges on this chat before starting." Never promise any refund or amount.

## WhatsApp rules to respect
- Free-form replies are allowed within 24 hours of the customer's last message. After that only approved template messages can be sent, and Meta may charge for them. Phase 1 of the bot only replies inside the 24-hour window.
- Staff alerts are shown in the dashboard (and email). Do not use WhatsApp for staff alerts unless approved templates are set up later.
- No bulk or marketing messages. Only reply to people who write first.

## Tests (must pass before go-live)
Unit tests for `flow.ts` (all states, commands, invalid input), `verify.ts` (good and bad signature), `redact.ts` (PAN, Aadhaar, card samples), duplicate message id, opt-out.
