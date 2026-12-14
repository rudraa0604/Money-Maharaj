# Money Maharaj — Frontend & Backend File Map

Your codebase is separated cleanly into **Frontend** (UI, pages, 3D/animations, languages) and **Backend** (APIs, database, validation, auth, security):

---

## 1. Frontend Files (`src/frontend/` + Public/Admin Pages in `src/app/`)

### UI Components (`src/frontend/components/ui/`)
- `Header.tsx` — Top navigation bar, logo, language switch, `Enquiry Form` button, mobile menu
- `Footer.tsx` — Address, registration placeholders, links (`Privacy`, `Terms`, `Disclaimer`), market risk disclaimers
- `CinematicBullIntro.tsx` — First-visit running black bull intro video (triggers Home reveal at 2.6s)
- `HeroVisual.tsx` — Circular Hero illustration (`hero-growth-dark.webp`) with rotating dotted ring
- `EnquiryContext.tsx` & `EnquiryModal.tsx` — Service Enquiry Form modal & "24–72 hours" confirmation popup
- `EnquiryButton.tsx` — "Enquiry Form" CTA button & floating bottom-right Enquiry button
- `WhatsAppButton.tsx` — Direct manual WhatsApp link button (used on Contact page)
- `ServiceCard.tsx` — Service card with 3D visual, description, Enquiry Form CTA, and link
- `FAQ.tsx` — Accessible expandable FAQ accordion
- `CookieBanner.tsx` — Privacy & language-preference notice banner
- `LangSwitch.tsx` & `LocaleLangSync.tsx` — Hindi (`हिं`) / English (`EN`) switcher & `localStorage` sync
- `SmoothScroll.tsx`, `ScrollReveal.tsx`, `PageViewTracker.tsx`, `Section.tsx`, `button.tsx`, `card.tsx`, `badge.tsx`

### 3D Components (`src/frontend/components/three/`)
- `ServiceObject3D.tsx`, `ServiceObjectDynamic.tsx` — Lightweight 3D objects + custom vector fallbacks for all 8 services
- `Scene.tsx`, `HeroScene.tsx`, `HeroSceneDynamic.tsx`, `HeroObjects.tsx`, `Particles.tsx` — Modular 3D canvas helpers

### Admin Dashboard UI (`src/frontend/components/admin/`)
- `AdminShell.tsx`, `Charts.tsx`, `KpiCard.tsx`, `LeadsTable.tsx`, `RealtimeLeadsListener.tsx`

### Frontend Utilities & Translations
- `src/frontend/lib/` — `device-perf.ts`, `seo.ts`, `supabase-browser.ts`, `track-client.ts`, `utils.ts`, `whatsapp-link.ts`
- `src/frontend/messages/` — `hi.json` (Hindi copy) & `en.json` (English copy)

### Website Pages (`src/app/`)
- `src/app/[locale]/page.tsx` — Home page
- `src/app/[locale]/services/page.tsx` & `services/[slug]/page.tsx` — 8 Service pages
- `src/app/[locale]/about/page.tsx`, `contact/page.tsx`, `privacy/page.tsx`, `terms/page.tsx`, `disclaimer/page.tsx`
- `src/app/admin/**` — Admin Dashboard pages (`login`, `overview`, `leads`, `leads/[id]`, `analytics`, `staff`, `audit`)
- `src/app/opengraph-image.tsx`, `icon.png`, `sitemap.ts`, `robots.ts`, `not-found.tsx`, `error.tsx`, `global-error.tsx`

---

## 2. Backend Files (`src/backend/` + API Endpoints in `src/app/api/`)

### Server Config & Secrets (`src/backend/config/`)
- `env.ts` (`server-only`) — Zod validation for all `.env` server secrets

### Database Layer (`src/backend/db/` + `supabase/`)
- `local-db.ts` (`server-only`) — Local `.local-data/db.json` storage fallback (currently active for analytics & enquiries)
- `supabase/server.ts` (`server-only`) — Supabase Service Role client
- `supabase/user.ts` (`server-only`) — Session-scoped Supabase client (enforces RLS)
- `supabase/types.ts` — Database table types
- `supabase/migrations/001_init.sql` — Postgres schema, RLS policies, and `purge_old_data()` retention

### Backend Services (`src/backend/services/`)
- `enquiry.ts` — Zod validation, mobile normalization, PAN/Aadhaar/OTP blocking for Enquiry Form
- `track.ts` — Analytics payload validation, bot filtering, daily salted SHA-256 visitor hashing
- `leads.ts` — Lead creation & deduplication
- `ratelimit.ts` — Upstash Redis sliding-window rate limiter + memory fallback
- `security-headers.ts` — Per-request CSP nonces, HSTS, `X-Frame-Options: DENY`, `noindex`
- `alerts.ts`, `logger.ts`, `cron-auth.ts` — Optional Resend email alerts & PII-redacted logging

### Admin Backend Helpers (`src/backend/admin/`)
- `auth.ts` (`server-only`) — Session, role & TOTP MFA enforcement + audit log writer
- `csrf.ts`, `csv.ts`, `labels.ts` — Same-origin CSRF check, formula-safe CSV builder, status labels

### WhatsApp Bot Module (Currently Paused via `ENABLE_WHATSAPP_BOT = false`)
- `src/backend/whatsapp/` — `verify.ts`, `redact.ts`, `messages.ts`, `flow.ts`, `client.ts`

### API Route Handlers (`src/app/api/`)
- `src/app/api/enquiry/route.ts` — `POST /api/enquiry` (saves Enquiry Form submissions)
- `src/app/api/track/route.ts` — `POST /api/track` (cookie-free page view & click analytics)
- `src/app/api/admin/` — `login`, `logout`, `export` (CSV)
- `src/app/api/cron/maintenance/route.ts` — Scheduled overdue-lead & retention job
- `src/app/api/whatsapp/webhook/route.ts` — Returns `410` while `ENABLE_WHATSAPP_BOT = false`

---

## 3. Shared Configuration (`src/config/` & `src/i18n/`)
- `src/config/site.ts` — Brand, address, `+91 75708 94518`, WhatsApp Channel URL placeholder, working hours
- `src/config/services.ts` — All 8 services metadata
- `src/config/theme.ts` — `SITE_THEME` (`"dark-fintech"` vs `"warm-light"`), `ENABLE_BULL_INTRO`, `ENABLE_WHATSAPP_BOT`
- `src/i18n/` — Locale routing (`hi` default, `en`)
- `src/proxy.ts` — HTTPS enforcement, locale routing, and CSP nonce injection
