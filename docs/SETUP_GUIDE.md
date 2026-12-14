# Your manual steps (the agent cannot do these)

## 1. Accounts (all free to start)
GitHub, Supabase, Vercel, Meta (Facebook) Business account, Upstash (optional), Resend (optional, email alerts).

## 2. Supabase
1. New project. Save the URL, anon key and service role key in a password manager. Never post the service role key anywhere.
2. SQL editor: run `supabase/migrations/001_init.sql`.
3. Auth → turn OFF "Allow new users to sign up". Create your owner user, then run the `insert into public.profiles ...` line from the end of the SQL file.
4. Enable MFA (TOTP) in Auth settings. Enable the `pg_cron` extension and schedule the purge job (line at the end of the SQL).

## 3. WhatsApp Business Cloud API (Meta)
1. developers.facebook.com → create an app (type Business) → add the WhatsApp product.
2. Use Meta's free **test number** first and test the full bot with your own phone.
3. For the real number +91 75708 94518: a number that is in the WhatsApp Business **app** cannot simply be used on the API. Check Meta's current options (the "coexistence" feature that lets the app and the API share a number, or moving the number to the API, or using a new number for the bot). Decide before go-live.
4. Create a System User with a permanent access token. Copy: phone number ID, business account ID, app secret, token. Make your own random verify token (long).
5. Webhook callback URL: `https://<your-domain>/api/whatsapp/webhook`, subscribe to `messages`.
6. Complete Meta Business verification and set the display name Money Maharaj.
7. Costs: replying to customers who write first inside 24 hours is free-form. Template messages and messages after 24 hours may be charged by Meta. Check Meta's current pricing page.

## 4. Vercel and domain
Import the GitHub repo, add all env vars from `architecture.md` (Production and Preview). Note: Vercel's free Hobby plan is meant for personal, non-commercial use. Check Vercel's current terms; for the company's live site use a paid plan or another host. Buy a domain and connect it. Turn on HTTPS only.

## 5. Before go-live
Replace placeholders (registration numbers, email, working hours). Get the wording checked by the company's compliance person. Complete the security checklist in `security.md`. Test with a few real people.
