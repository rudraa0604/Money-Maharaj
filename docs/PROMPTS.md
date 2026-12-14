# Step by step prompts for Antigravity

Before you start:
1. Make an empty folder `money-maharaj`. Put all `.md` plan files in a `docs/` folder inside it. Copy the `supabase/` folder and `assets/` folder to the project root.
2. Open the folder in Antigravity.
3. Give the prompts one by one. Wait for each to finish. Read every terminal command before you allow it.
4. Do SETUP_GUIDE.md steps 1 and 2 (accounts and Supabase) before Prompt 7. Do step 3 (Meta) before Prompt 8 testing.
5. Never paste real keys into the chat. Put them only in `.env.local`.

Every prompt ends with the same line: "Run build, lint and tests. Update docs/brain.md. Then stop."

---
### Prompt 0: Read and setup
```
Read every file in docs/: prd.md, architecture.md, rules.md, phases.md, design.md, brain.md, whatsapp-bot.md, dashboard.md, security.md, REPOS.md, SETUP_GUIDE.md, and supabase/migrations/001_init.sql. This is the full plan for the "Money Maharaj" website, WhatsApp bot and admin dashboard. Follow rules.md and security.md strictly. Do Phase 0 from phases.md only: folder setup, copy assets/logo.png to public/logo.png, git init, .gitignore (ignore .env* except .env.example), .env.example with the variable names from architecture.md and no values, and a pre-commit secret scan with trufflehog. Summarise your understanding in 12 lines. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 1: Scaffold
```
Do Phase 1 from docs/phases.md. Next.js App Router + TypeScript + Tailwind + shadcn/ui, next-intl with /hi and /en (Hindi default), fonts and colour tokens from design.md, config/site.ts (brand Money Maharaj, legal name, address Saidpur Ghazipur 233304, number 917570894518, registration placeholders marked TODO, working hours Mon-Sat 10:00-19:00 IST marked TODO), config/services.ts, and lib/env.ts with zod. Pin exact versions, only free MIT/Apache/BSD/ISC packages, no release younger than 2 weeks. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 2: Layout and UI kit
```
Do Phase 2 from docs/phases.md. Header, Footer (risk disclaimer, legal name, address, registration placeholders), language switch, floating WhatsApp button, ServiceCard, FAQ, and buildWhatsAppLink using the number only from config/site.ts. Follow docs/design.md and use the design principles of ui-ux-pro-max-skill, taste-skill and hallmark. Check 360px and 1280px. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 3: 3D hero
```
Do Phase 3 from docs/phases.md. Build the hero with react-three-fiber and drei: floating gold rupee coins, rising green 3D bars with a gold arrow, soft gold particles, parallax, warm-white bright background, light bloom only. Simple geometry, no heavy models. Add Lenis smooth scroll, low-end device fallback and reduced-motion support from docs/architecture.md. Make it look premium and attractive. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 4: Home page
```
Do Phase 4 from docs/phases.md. All home sections in the order in docs/prd.md, Hindi and English text from docs/design.md in messages/hi.json and messages/en.json, GSAP ScrollTrigger animations, 3D service cards. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 5: Service pages and other pages
```
Do Phase 5 from docs/phases.md. 8 service pages from config/services.ts, each with its own 3D object, short sections, FAQ, and a WhatsApp button with a prefilled message in the page language. About, Contact, Privacy and Disclaimer pages. Follow the compliance rules in docs/rules.md exactly (no return promises; Sahara refund wording; do not show our charges). Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 6: SEO and speed
```
Do Phase 6 from docs/phases.md: metadata, Open Graph image, sitemap, robots, LocalBusiness structured data, image optimisation, accessibility fixes, Lighthouse mobile. Meet the targets in docs/prd.md. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 7: Database, auth, analytics
```
Do Phase 7 from docs/phases.md. Use supabase/migrations/001_init.sql exactly (do not weaken any RLS policy). Create lib/supabase/server.ts (service role, import "server-only"), user.ts (session client), browser.ts (anon). Build /api/track as in docs/dashboard.md (zod validation, rate limit, hashed visitor, bot filter) and call it for page views and WhatsApp clicks. Write tests that prove a logged-out request cannot read any table. I have already run the SQL in Supabase; put my keys only in .env.local. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 8: WhatsApp bot
```
Do Phase 8 from docs/phases.md exactly as described in docs/whatsapp-bot.md: webhook route with GET verify and POST with X-Hub-Signature-256 check, duplicate-id protection, size limit, rate limit, state machine flow in Hindi and English, redaction of PAN/Aadhaar/card numbers, consent before saving a lead, dedupe leads, opt-out, working-hours message. Write unit tests for flow, signature check and redaction, and a local script that sends fake webhook events so I can test without Meta. Never log message bodies or phone numbers. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 9: Dashboard
```
Do Phase 9 from docs/phases.md exactly as described in docs/dashboard.md: /admin with Supabase login, required MFA for admin, role checks on the server for every page and action, overview with KPI cards and recharts, leads table with filters, lead detail with status, assignment, notes and read-only chat history, analytics, staff page, audit log, CSV export (admin only, audit logged), realtime new-lead updates, 30-minute idle sign-out, noindex. Follow docs/design.md dashboard section. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 10: Security hardening and CI
```
Do Phase 10 from docs/phases.md using docs/security.md. Add strict CSP with nonces and all security headers, CSRF protection for admin actions, rate limits, error pages without internals. Create .github/workflows ci.yml (install, lint, typecheck, test, build, npm audit) and security.yml (CodeQL, trufflehog, OWASP ZAP baseline against the preview URL). Pin every action to a commit SHA. Add Dependabot. Go through the OWASP cheat sheets (authentication, session, input validation, CSP, logging, secrets, REST) and the API-Security-Checklist, fix every gap, and tick the items in docs/brain.md. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 11: Automation and reliability
```
Do Phase 11 from docs/phases.md: flag leads that stay "new" for more than 2 hours as overdue, optional email alert to the owner through Resend free tier (only if RESEND_API_KEY exists), daily retention job (purge_old_data), background jobs with Inngest or Supabase pg_cron (choose the simpler safe one and explain why), and clear error logging without personal data. Run build, lint and tests. Update docs/brain.md. Then stop.
```
### Prompt 12: Final test and deploy
```
Do Phase 12 from docs/phases.md. Write Playwright tests: home in both languages, language switch, every WhatsApp link and message, admin login and role access, and a full lead flow using the fake webhook script. Test widths 360, 390, 768, 1280. Search the whole repo and build output for any secret or key. Write README.md with run and deploy steps. Give me a final go-live checklist from docs/security.md and docs/SETUP_GUIDE.md. Run build, lint and tests. Update docs/brain.md. Then stop.
```

---
### If something is wrong
Say exactly what is wrong (for example "On mobile the hero is slow"). Add: "Follow docs/rules.md and docs/security.md, then update docs/brain.md."

### After deploy
Run nuclei and ZAP on your live domain (own domain only) and fix findings. Rotate any key that was ever shown in a chat or screenshot.
