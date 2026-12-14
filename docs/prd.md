# PRD: Money Maharaj Website (Phase 1)

## 1. Brand
- Brand name on the site: **Money Maharaj**. Tagline: "Invest | Grow | Prosper". Sub-tagline: "Smart Investment • Better Future".
- Legal name (footer and About only): **Complete Capital Market Consultancy Services**.
- Address: Saidpur, District Ghazipur, Uttar Pradesh - 233304.
- WhatsApp and phone: **+91 75708 94518** (digits for links: 917570894518). Keep it in ONE config file only.
- Email (demo): info@moneymaharaj.example
- Logo: `assets/logo.png` (round logo, navy + gold + green, orange-to-pink ring).

## 2. Goal
A fully 3D, bright, attractive, bilingual (Hindi + English) marketing website. Every "Talk on WhatsApp" button opens WhatsApp chat with our number. The site does NOT take investments, payments or forms. It brings visitors to WhatsApp, where a 24/7 bot collects their enquiry (with consent) and passes it to staff through the dashboard.

## 3. Audience
Small-town and city Indian families, first-time investors, shopkeepers, farmers, senior citizens. Many use phones with average internet. Text must be simple.

## 4. Services (one page each)
1. Share Market (demat and trading support)
2. Mutual Funds and SIP
3. Gold and Silver Investment
4. Health Insurance
5. Life Insurance
6. General Insurance (motor, home, travel, etc.)
7. CSC Services (PAN card, and other CSC work A to Z)
8. Sahara Refund Help (help with the claim form on the official government CRCS-Sahara Refund portal)

## 5. Pages
Home, Services (list), 8 service pages, About, Contact, Privacy Policy, Disclaimer. Each page exists in `/hi` and `/en`.

## 6. Home page sections (in order)
Hero (3D) → Trust strip (registrations as placeholders) → Services (3D cards) → How it works (3 steps: Tap WhatsApp → Talk to our expert → Get your work done) → Why Money Maharaj → FAQ → Final WhatsApp call-to-action → Footer with disclaimers.

## 7. Functional requirements
- Language switch Hindi / English in header. Default Hindi. Remember choice.
- Floating WhatsApp button on every page, plus a button on every service card and page. Each opens `https://wa.me/917570894518?text=<prefilled message for that service, in the page language>`.
- Mobile first. Must work smoothly on a low-end phone.
- SEO: titles, descriptions, Open Graph, sitemap, robots, local business structured data (name, address, phone).

## 8. Scope (full project)
Website (Phases 1 to 6), database + private analytics (7), WhatsApp bot (8), admin dashboard (9), security + CI (10), automation (11), test + deploy (12). Details: whatsapp-bot.md, dashboard.md, security.md, architecture.md.
Not now: AI chatbot, payments, online investment on the site, forms (WhatsApp is the only way to contact). The site never takes money or investments.

## 9. Compliance (must follow)
See rules.md section "Compliance". No return promises. Footer risk text on every page.

## 10. Done means
`npm run build` and tests pass. The WhatsApp bot works end to end with a test number. Dashboard works with roles and MFA. Security checklist (security.md section 9) is fully ticked. Lighthouse mobile: Performance 80+, Accessibility 90+, SEO 90+. All WhatsApp buttons tested. Hindi and English both complete.
