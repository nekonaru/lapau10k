# Supabase setup

1. Create a project at https://supabase.com, then copy the project URL and the anon key into `.env.local` (see `.env.example`).
2. Run the migrations in order from `supabase/migrations/` in the SQL editor, or with the Supabase CLI (`supabase db push`) if it is linked to the project.
3. Create the first admin account:
   1. Dashboard, Authentication, Users, Add user (email and password).
   2. Run this SQL with the new user id:
      ```sql
      insert into public.admin_users (id, nama, shift_id)
      values ('<auth user id>', 'Nama Admin', (select id from public.admin_shifts order by jam_mulai limit 1));
      ```
   3. Repeat per shift account. Each shift can have its own login.
4. Storage buckets are created by the migration: `produk` (public), `qris` (public), `pengajuan` (private), `bukti` (private).
5. Scheduled jobs run from Vercel cron (`vercel.json`), calling `/api/cron/kadaluwarsa` and `/api/cron/harian`. Set `CRON_SECRET` and `SUPABASE_SERVICE_ROLE_KEY` in the hosting environment. Without a Supabase account the app runs in demo mode with sample data.
