# Admin Dashboard (inside the website, `/admin`)

Login only. Not linked from the public site. `robots: noindex`.

## Auth
- Supabase Auth, email + password. **MFA (TOTP) required for admin.** Staff recommended.
- Sign-up is OFF. Admin creates staff users in Supabase and a `profiles` row.
- Roles: `admin` (everything, export, staff management, audit log), `staff` (view and update leads, add notes).
- Auto sign-out after 30 minutes idle. Login attempts rate limited.
- All admin pages and server actions check the session AND the role on the server. Never trust the UI alone.

## Pages
1. **Overview**: cards (visitors today / 7 days / 30 days, WhatsApp button clicks, new chats, new leads, "ready to start" leads, converted). Charts (recharts): visitors per day, leads per day, leads by service, funnel New → Contacted → In progress → Converted. Date range filter.
2. **Leads**: table (TanStack Table) with search, filters (service, status, intent, assigned to, date), sort, pagination, "overdue" badge when a new lead is older than 2 hours. Row click opens the lead.
3. **Lead detail**: contact info, answers from the bot, status change, assign to staff, notes timeline, chat history (read only), "Open in WhatsApp" button (wa.me link).
4. **Website analytics**: top pages, language split (Hindi/English), clicks on WhatsApp by service.
5. **Staff** (admin only): list, add or deactivate staff, set role.
6. **Audit log** (admin only): who changed what.
7. **Export** (admin only): CSV of leads for a date range. Every export is written to the audit log.

## Realtime
New lead shows at the top without refresh (Supabase Realtime) with a small sound and a browser notification (if allowed).

## Design
Same brand colours as the website but calm and clean: white cards, navy text, gold highlights, green for success. Fully responsive (staff may use phones). Hindi and English labels. Use shadcn/ui components.

## Website analytics (own, private, no cookies)
- Browser sends `POST /api/track` with `{type, path, service, locale}` (page view, or WhatsApp click). Server validates with zod, rate limits, computes `visitor_hash = sha256(ip + user-agent + daily salt)` and stores only the hash. No IP, no cookie. Ignore bots by user-agent.
- Optional later: `counterscale` (needs a free Cloudflare account) or `plausible` (needs its own server).

## Data protection
Show a short privacy note on the website and in the bot. Keep only what is needed. Retention: chat messages 12 months, analytics 18 months (SQL function included). Delete a person's data when they ask (admin action, audit logged). Follow the principles of India's DPDP Act (consent, purpose, deletion). Wording to be checked by the company's compliance person.
