# Architecture (full system)

## Stack (all free and open source; MIT/Apache/BSD/ISC)
- Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- 3D: three, @react-three/fiber, @react-three/drei, @react-three/postprocessing (light bloom only)
- Motion: gsap (ScrollTrigger), lenis (smooth scroll), framer-motion
- i18n: next-intl (`/hi`, `/en`)
- Backend: Next.js route handlers + server actions (serverless). No separate server.
- Database + Auth + Realtime: Supabase (Postgres, RLS, Auth with MFA)
- Charts and tables (dashboard): recharts, @tanstack/react-table
- Validation: zod. Tests: vitest (unit), playwright (browser tests)
- Rate limit: @upstash/ratelimit with Upstash Redis free tier (or a DB counter)
- Background jobs (Phase 11): Inngest (open source SDK) or Supabase pg_cron
- Hosting: Vercel for now (see SETUP_GUIDE.md note on plan terms). Later: own hosting.
Pin exact versions. Avoid releases younger than 2 weeks. Run `npm audit`.

## Folder layout
```
src/
  app/[locale]/                 public pages (home, services, services/[slug], about, contact, privacy, disclaimer)
  app/admin/                    dashboard (login, overview, leads, leads/[id], analytics, staff, audit)
  app/api/whatsapp/webhook/     WhatsApp bot webhook
  app/api/track/                private analytics beacon
  app/sitemap.ts, robots.ts
  components/three/             Scene, HeroScene, Coin, BarChart3D, Shield, GoldBars, IdCard, Wallet, Particles
  components/ui/                Header, Footer, LangSwitch, WhatsAppButton, ServiceCard, FAQ, Section
  components/admin/             KpiCard, LeadsTable, LeadForm, Charts, Filters
  config/site.ts                single source: brand, legal name, address, phone, WhatsApp, registrations, working hours
  config/services.ts            8 services: slug, icon, 3D object id
  lib/whatsapp/                 client, verify, flow, messages, redact
  lib/supabase/                 server.ts (service role, server-only), user.ts (session client), browser.ts (anon)
  lib/leads.ts, lib/track.ts, lib/ratelimit.ts, lib/env.ts (zod-validated env, fails fast)
  messages/hi.json, en.json
supabase/migrations/001_init.sql
tests/                          unit + e2e
.github/workflows/              ci.yml (build, test, audit), security.yml (CodeQL, trufflehog, ZAP)
```

## Data flow
Visitor → website (3D, bilingual) → taps WhatsApp button (click tracked) → WhatsApp chat → Meta Cloud API → `/api/whatsapp/webhook` → bot flow → Supabase (contact, messages, lead) → dashboard (realtime) → staff contacts the customer.

## 3D design
- Build objects from simple geometry (no heavy models). Lazy load with `next/dynamic` and `ssr:false`.
- Hero: floating gold rupee coins, rising green 3D bars with a gold arrow, soft gold particles, parallax.
- Service cards and pages: one small 3D object each (coin stack, bar chart, shield, orbit/pie, gold and silver bars, id card, wallet).
- Scroll: GSAP ScrollTrigger drives gentle camera and object movement.
- Performance guard: low-end detection (`hardwareConcurrency`, memory, screen width, `prefers-reduced-motion`) → fewer objects, no particles, `dpr` max 1.5, or static image. Pause rendering off-screen.

## Environment variables (names only; values never in repo)
`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_GRAPH_VERSION`, `ANALYTICS_SALT`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RESEND_API_KEY` (optional, email alerts).
`lib/env.ts` validates them with zod at startup.

## Related files
`whatsapp-bot.md`, `dashboard.md`, `security.md`, `supabase/migrations/001_init.sql`, `REPOS.md`.
