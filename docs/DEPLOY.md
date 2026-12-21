# Deploy Guide

From an empty account to a live site: Supabase, Vercel, and the optional Turnstile widget. Follow the steps in order.

## What you need

| Item | Needed | Notes |
|------|--------|-------|
| GitHub repository | Yes | `nekonaru/lapau10k` |
| Supabase account | Yes for real use | Free tier is enough to start |
| Vercel account | Yes for hosting | Free tier is enough to start |
| Cloudflare Turnstile | Optional | Form protection, recommended for production |

## 1. Supabase

1. Create a project at [supabase.com](https://supabase.com). Use the Singapore region for Padang, and save the database password somewhere safe.
2. Copy the connection values from the dashboard:
   - **Project URL**: Settings, General (`https://<project-ref>.supabase.co`). The ref is case-sensitive, copy it, never retype it.
   - **Publishable key**: Settings, API Keys. Goes to `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - **Secret key**: same page. Goes to `SUPABASE_SERVICE_ROLE_KEY`, server only. If the new secret key is rejected, use the legacy `service_role` JWT from "View legacy API keys".
3. Run the migrations in the SQL Editor, one file at a time, in this order:

   | File | What it adds |
   |------|--------------|
   | `0001_init.sql` | Tables, RLS, functions, storage buckets |
   | `0002_seed.sql` | Categories, Padang zones, shifts, settings |
   | `0003_fix_order_token.sql` | Order token fix (only needed if 0001 was already applied before) |
   | `0004_fix_order_code_and_shipping.sql` | Order code and free shipping fix |
   | `0005_cron_jobs.sql` | pg_cron jobs (enable pg_cron in Database, Extensions first) |
   | `0006_reviews.sql` | Product and store reviews |
   | `0007_review_product_restrict.sql` | Review relation hardening |

   Each file must end with "Success" before the next one.
4. Authentication, Sign In / Providers: turn off **Allow new users to sign up**.
5. Authentication, Users: add an admin user (email and password, confirm the email). Then run this in the SQL Editor with the new user id:
   ```sql
   insert into public.admin_users (id, nama, shift_id)
   values ('<auth-user-id>', 'Nama Admin',
     (select id from public.admin_shifts order by jam_mulai limit 1));
   ```
6. Storage: the migration creates the buckets `produk`, `qris` (public), `pengajuan`, `bukti` (private).
7. Backups: the free tier has none. Enable a paid backup plan or schedule `pg_dump` before real sales.

## 2. Local environment

1. Copy the template: `cp .env.example .env.local` (Windows: `Copy-Item .env.example .env.local`).
2. Fill it:

| Variable | Where to get it |
|----------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase, Settings, General |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase, Settings, API Keys, publishable |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase, Settings, API Keys, secret (never public) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` locally, your domain in production |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare (optional) |
| `TURNSTILE_SECRET_KEY` | Cloudflare (optional) |
| `CRON_SECRET` | Any long random string, for example `openssl rand -hex 32` |

3. Install and check: `npm install` then `npm run validate`.
4. Start: `npm run dev`, open `http://localhost:3000` and log in at `/admin`.

## 3. Vercel

1. Import the repository at [vercel.com](https://vercel.com). Next.js is detected automatically, no build settings needed.
2. Add every variable from the table above in Settings, Environment Variables (Production and Preview). Public values are safe as Config, treat the service role key and cron secret as secrets.
3. Functions run in Singapore (`regions: ["sin1"]` in `vercel.json`), close to Supabase.
4. Deploy. Then add your domain in Settings, Domains and set `NEXT_PUBLIC_SITE_URL` to it. Redeploy after any `NEXT_PUBLIC_*` change, because those values are read at build time.
5. Scheduled jobs run inside Supabase with pg_cron (`0005`), so Vercel Hobby's daily cron limit does not matter. The `/api/cron/*` routes stay available for manual calls with `CRON_SECRET`.

## 4. Turnstile (optional)

1. In the Cloudflare dashboard, create a Turnstile widget for your domain.
2. Copy the site key and the secret key into Vercel.
3. Redeploy. The widget appears on checkout and the partner form, and the server verifies it.

## 5. After deploy

1. Check for exposed files: `node scripts/check-exposed.mjs https://your-domain`.
2. Open the home page, catalog, checkout and partner form on a phone.
3. Log in at `/admin`, fill the store settings (WhatsApp numbers, bank or QRIS, shipping zones, hours).
4. Place one test order, mark it paid, write a review, then clean up the test data in the admin panel.
5. Confirm the daily jobs: `select * from cron.job;` in the SQL Editor.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `DNS name does not exist` | Wrong or truncated project ref | Copy the Project URL again |
| Demo banner still shows in production | `NEXT_PUBLIC_*` missing at build time | Add the variables, then redeploy |
| Admin login always fails | User not confirmed, or no `admin_users` row | Confirm the email and insert the row |
| Secret key returns 401 | New key not accepted | Use the legacy `service_role` key |
| Reviews missing | `0006` not applied | Run the migration |
| No WhatsApp number on the button | Shift and main number are empty | Fill them in Pengaturan or Shift |
| Cron not running | pg_cron not enabled | Database, Extensions, enable pg_cron, rerun `0005` |
