# Rules for the AI agent (read before every task)

## Working rules
1. Read `prd.md`, `architecture.md`, `design.md`, `phases.md`, `brain.md` before starting.
2. Work phase by phase. Do only the current phase. Do not skip ahead.
3. After each phase: run `npm run build` and `npm run lint`, fix errors, then update `brain.md` (what is done, what is next, any problem).
4. Keep code simple, typed and commented where it is not obvious. No unused packages.
5. All text lives in `messages/hi.json` and `messages/en.json`. No hard-coded text in components.
6. Brand name on the site is **Money Maharaj**. Legal name only in footer, About and legal pages.
7. Phone and WhatsApp number only in `config/site.ts`.
8. Use only free, open source packages with MIT/Apache/BSD/ISC licences. No paid API, no paid service.
9. Use the design guidance from the repos listed in REPOS.md (taste, hallmark, ui-ux-pro-max, awesome-design-md) for UI, and the OWASP cheat sheets for security.
10. If something is unclear, make a sensible choice, note it in `brain.md`, and continue.

## Security rules
- Never put API keys, tokens or passwords in code. Use `.env` and keep `.env.example`.
- Do not add trackers or third-party scripts without writing it in `brain.md`.
- Personal data is collected only through the WhatsApp bot after the customer says Yes to consent, and stored only in Supabase with RLS.
- Follow security.md in full. Security has priority over speed, looks and features. If a feature is unsafe, do not build it and tell the owner.
- Never ask for or store PAN, Aadhaar, bank or card details, OTP or passwords anywhere.
- Never use the Supabase service role key in browser code. Every server module that uses a secret imports `server-only`.
- Write tests for the webhook signature check, bot flow, redaction and RLS before marking a phase done.
- Scan only the company's own domain with security tools.

## Compliance rules (finance website, India)
- Never promise or estimate returns. No lines like "get 12% return", "double your money", "guaranteed", "risk free".
- No investment advice. Only describe what we help with.
- Show this on every page footer (Hindi + English):
  "Mutual fund investments are subject to market risks. Read all scheme related documents carefully. Past performance is not indicative of future returns. Insurance is the subject matter of solicitation."
- Registrations are placeholders for now: `ARN-XXXXX`, `SEBI Reg. No.: XXXXXXXX`, `IRDAI POSP Code: XXXXXXXX`, `CSC VLE ID: XXXXXXXX`. Never invent real-looking numbers. Mark them in `config/site.ts` with `// TODO: replace with real number`.
- Sahara Refund: do not promise any refund or amount. Say we help fill the claim form on the official government CRCS-Sahara Refund portal, and that the government claim is free. Do not show our charges on the site (our team tells charges on WhatsApp before starting).
- The website does not take investments or money. It only connects people to WhatsApp.
- Legal wording must be checked by the company's compliance person before going live (note this in `brain.md`).

## Quality rules
- Mobile first. Test widths 360, 390, 768, 1280.
- Accessibility: alt text, focus states, contrast, keyboard use, `prefers-reduced-motion`.
- Hindi text must use a good Devanagari font (Noto Sans Devanagari or similar, via `next/font`).
- Do not use dark heavy backgrounds. Keep the theme bright (see design.md).
