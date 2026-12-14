# Phases (full project)

Do one phase at a time. At the end of each: `npm run build`, lint, tests, update `brain.md`. Stop and wait for the owner's next prompt.

0. **Setup**: folders, docs in `docs/`, logo, git, `.gitignore`, `.env.example`, pre-commit secret scan (trufflehog).
1. **Scaffold**: Next.js, TS, Tailwind, shadcn/ui, next-intl (`/hi`, `/en`), fonts, colour tokens, `config/site.ts`, `config/services.ts`, `lib/env.ts`.
2. **Layout and UI kit**: Header, Footer (disclaimer, placeholders), language switch, floating WhatsApp button, ServiceCard, FAQ, `buildWhatsAppLink`.
3. **3D hero**: coins, bars, arrow, particles, parallax, Lenis, low-end fallback.
4. **Home page**: all sections, GSAP animations, 3D service cards.
5. **Service pages and other pages**: 8 service pages with 3D objects, About, Contact, Privacy, Disclaimer.
6. **SEO and speed**: metadata, Open Graph, sitemap, robots, structured data, image optimisation, accessibility, Lighthouse targets.
7. **Database, auth, analytics**: apply `001_init.sql`, Supabase clients, `/api/track`, track page views and WhatsApp clicks, rate limits.
8. **WhatsApp bot**: webhook, signature check, flow, messages (hi/en), redaction, leads, opt-out, unit tests. Test with Meta's test number first.
9. **Dashboard**: login with MFA, roles, overview, leads, lead detail, analytics, staff, audit log, CSV export, realtime.
10. **Security hardening and CI**: headers/CSP, CodeQL, trufflehog, ZAP baseline, npm audit, Dependabot, tick the OWASP and API checklists, fix findings.
11. **Automation and reliability**: overdue-lead flag (new for more than 2 hours), optional email alert to the owner (Resend free tier), daily retention job, background jobs via Inngest or pg_cron, error alerts.
12. **Final test and deploy**: Playwright tests (home, language switch, WhatsApp links, admin login, lead flow with a mock webhook), widths 360/390/768/1280, deploy to Vercel, connect domain, set env vars, point Meta webhook to the live URL, run nuclei and ZAP on the live site, write README.

## Later (not now)
More Indian languages; staff reply box inside the dashboard (24-hour window); AI chatbot with a free-tier API and strict guardrails (no advice, no returns); approved WhatsApp templates for follow-ups; n8n for extra automations (needs its own server).
