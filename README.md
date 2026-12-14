# Money Maharaj — Website, WhatsApp Bot & Admin Dashboard

Bilingual (`hi` default + `en`) 3D financial services marketing website, 24/7 menu-based WhatsApp Cloud API bot, and protected Admin Dashboard for **Money Maharaj** (**Complete Capital Market Consultancy Services**, Saidpur, District Ghazipur, Uttar Pradesh - 233304).

---

## Architecture Overview
- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, `next-intl` (`/hi`, `/en`), React Three Fiber + Drei + Postprocessing (light bloom only + low-end/reduced-motion fallbacks), GSAP ScrollTrigger, Lenis.
- **Backend & Database**: Next.js Route Handlers + Server Actions, Supabase Postgres with strict Row Level Security (`supabase/migrations/001_init.sql`), Upstash Redis rate limiting (with memory fallback).
- **WhatsApp Bot**: Meta Cloud API webhook (`/api/whatsapp/webhook`) with `X-Hub-Signature-256` HMAC verification, `wa_message_id` deduplication, PII redaction (PAN/Aadhaar/cards/OTPs), explicit consent before lead creation, and 24-hour lead deduplication.
- **Admin Dashboard (`/admin`)**: Supabase Auth + mandatory TOTP MFA (`aal2`) for `admin`, server-side role checks, 30-minute idle auto-sign-out, Recharts analytics, TanStack Table leads management, formula-safe audit-logged CSV export, Supabase Realtime notifications, and DPDP contact deletion.

---

## Local Development

1. **Install dependencies**
   ```bash
   npm ci
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your real values (never commit `.env.local` or paste real keys into chat):
   ```bash
   cp .env.example .env.local
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000/hi](http://localhost:3000/hi) or [http://localhost:3000/en](http://localhost:3000/en).

4. **Test the WhatsApp bot locally (without Meta)**
   Set `WHATSAPP_APP_SECRET` in your environment (optional; defaults to `local-dev-secret`) and run:
   ```bash
   node scripts/test-webhook.mjs
   ```

---

## Verification Commands
```bash
npm run lint        # ESLint
npm run typecheck   # TypeScript check
npm test            # Vitest unit tests
npm run build       # Production Next.js build
npm run test:e2e    # Playwright E2E suite (after build & browser install)
npm audit --audit-level=high
```

---

## Supabase & Meta Setup Summary
See `docs/SETUP_GUIDE.md` for full step-by-step instructions:
1. Create a Supabase project and run `supabase/migrations/001_init.sql`.
2. Disable public sign-up in Supabase Auth, enable TOTP MFA, create your owner user, and insert their `admin` row in `public.profiles`.
3. Enable `pg_cron` in Supabase and schedule `select public.purge_old_data();`.
4. Configure Meta WhatsApp Cloud API webhook pointing to `https://<your-domain>/api/whatsapp/webhook` and subscribe to `messages`.

---

## Deployment (Vercel)
1. Push repository to GitHub (verify CI & security workflows pass).
2. Import repository into Vercel (use an appropriate commercial plan for live business hosting; check Vercel's current terms).
3. Add all environment variables from `.env.example` in Vercel Project Settings (Production & Preview).
4. Connect your custom domain with HTTPS-only enabled.
5. Complete the Go-Live Checklist in `docs/security.md` Section 9 and run OWASP ZAP + `nuclei` against your own domain only.
