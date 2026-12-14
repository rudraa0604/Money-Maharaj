# Security Plan (top priority)

## 1. Secrets
- Secrets only in server env vars (Vercel project settings locally in `.env.local`). `.gitignore` has `.env*` except `.env.example`.
- `SUPABASE_SERVICE_ROLE_KEY`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `ANALYTICS_SALT`, `UPSTASH_*` are server only. Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` may reach the browser.
- Add `import "server-only"` to every module that reads a server secret.
- Scan with **trufflehog** before every commit (pre-commit hook) and in CI. If a key ever leaks: rotate it at once.
- Optional: **Infisical** (free cloud or self hosted) as the secrets manager that syncs to Vercel.

## 2. Web app
- Security headers: strict CSP (with nonces), HSTS, X-Content-Type-Options, X-Frame-Options or frame-ancestors, Referrer-Policy, Permissions-Policy.
- Validate every input with zod (API routes, server actions, webhook). Reject unknown fields.
- No `dangerouslySetInnerHTML`. No `eval`. Escape everything shown from the database (names typed by customers are untrusted).
- Cookies: HttpOnly, Secure, SameSite=Lax. CSRF protection on all state-changing admin actions.
- Rate limit: `/api/track`, `/api/whatsapp/webhook`, admin login.
- Error pages must not show stack traces or env values.

## 3. Database (Supabase)
- RLS on every table (see `supabase/migrations/001_init.sql`). Anon role has no access. Test the policies: a logged-out request and a staff request must fail where expected.
- Service role key only in server code that needs it (webhook, tracking). The dashboard uses the logged-in user's session so RLS applies.
- Turn on Supabase backups as far as the plan allows and keep a monthly manual export.

## 4. WhatsApp
Signature check, duplicate id check, size limit, redaction of PAN/Aadhaar/card numbers, no sensitive questions, opt-out respected. See `whatsapp-bot.md`.

## 5. Dependencies and supply chain
- Pin exact versions. Do not use a release younger than 2 weeks. Commit the lock file.
- `npm audit` must show no high or critical issues. Dependabot (or Renovate) for updates, reviewed by a human.
- Only MIT, Apache-2.0, BSD or ISC packages.

## 6. Automated checks (GitHub Actions on every push and pull request)
Install, lint, type check, unit tests, build; `npm audit`; **CodeQL** code scanning; **trufflehog** secret scan; **OWASP ZAP baseline scan** against the deployed preview URL. Pin every action to a commit SHA. Block merge when a check fails.

## 7. After deploy (own site only)
Run **nuclei** (with `nuclei-templates`) and the ZAP baseline against the live domain. Only scan the company's own domain. Fix findings, then re-run.

## 8. Checklists to follow
`OWASP/CheatSheetSeries` (Authentication, Session, Input Validation, CSP, Logging, Secrets Management, REST Security) and `shieldfy/API-Security-Checklist` for the API routes. Tick each item in `brain.md`.

## 9. Go-live security checklist
- [ ] No secret in the repo or the build output (search for the key names)
- [ ] All Supabase tables have RLS, tested
- [ ] Admin has MFA, sign-up disabled
- [ ] Webhook rejects wrong signature
- [ ] CSP and security headers verified (securityheaders.com style check)
- [ ] ZAP and nuclei: no high findings
- [ ] Privacy policy and disclaimer pages live
- [ ] Backup and key-rotation notes written in `brain.md`
