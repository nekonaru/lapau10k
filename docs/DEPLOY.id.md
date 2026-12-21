# Panduan Deploy

Dari akun kosong sampai situs live: Supabase, Vercel, dan widget Turnstile opsional. Ikuti berurutan.

## Yang dibutuhkan

| Item | Wajib | Catatan |
|------|-------|---------|
| Repositori GitHub | Ya | `nekonaru/lapau10k` |
| Akun Supabase | Ya untuk pemakaian nyata | Tier gratis cukup untuk mulai |
| Akun Vercel | Ya untuk hosting | Tier gratis cukup untuk mulai |
| Cloudflare Turnstile | Opsional | Proteksi form, disarankan untuk produksi |

## 1. Supabase

1. Buat project di [supabase.com](https://supabase.com). Pilih region Singapore untuk Padang, dan simpan password database di tempat aman.
2. Salin nilai koneksi dari dashboard:
   - **Project URL**: Settings, General (`https://<project-ref>.supabase.co`). Ref membedakan huruf kecil, salin, jangan diketik ulang.
   - **Publishable key**: Settings, API Keys. Masuk ke `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - **Secret key**: halaman yang sama. Masuk ke `SUPABASE_SERVICE_ROLE_KEY`, hanya server. Bila secret key baru ditolak, pakai JWT `service_role` lama dari "View legacy API keys".
3. Jalankan migrasi di SQL Editor, satu file sekali, berurutan:

   | File | Isinya |
   |------|--------|
   | `0001_init.sql` | Tabel, RLS, fungsi, bucket storage |
   | `0002_seed.sql` | Kategori, zona Padang, shift, pengaturan |
   | `0003_fix_order_token.sql` | Perbaikan token pesanan (hanya bila 0001 sudah pernah dijalankan) |
   | `0004_fix_order_code_and_shipping.sql` | Perbaikan kode pesanan dan gratis ongkir |
   | `0005_cron_jobs.sql` | Job pg_cron (aktifkan dulu pg_cron di Database, Extensions) |
   | `0006_reviews.sql` | Ulasan produk dan toko |
   | `0007_review_product_restrict.sql` | Penguatan relasi ulasan |

   Tiap file harus berakhir "Success" sebelum lanjut.
4. Authentication, Sign In / Providers: matikan **Allow new users to sign up**.
5. Authentication, Users: tambah user admin (email dan password, konfirmasi email). Lalu jalankan di SQL Editor dengan id user tersebut:
   ```sql
   insert into public.admin_users (id, nama, shift_id)
   values ('<auth-user-id>', 'Nama Admin',
     (select id from public.admin_shifts order by jam_mulai limit 1));
   ```
6. Storage: migrasi membuat bucket `produk`, `qris` (publik), `pengajuan`, `bukti` (privat).
7. Backup: tier gratis tidak punya backup. Aktifkan paket backup berbayar atau jadwalkan `pg_dump` sebelum dipakai jualan.

## 2. Environment lokal

1. Salin template: `cp .env.example .env.local` (Windows: `Copy-Item .env.example .env.local`).
2. Isi:

| Variabel | Sumbernya |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase, Settings, General |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase, Settings, API Keys, publishable |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase, Settings, API Keys, secret (jangan publik) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` lokal, domain Anda di produksi |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare (opsional) |
| `TURNSTILE_SECRET_KEY` | Cloudflare (opsional) |
| `CRON_SECRET` | String acak panjang, misalnya `openssl rand -hex 32` |

3. Pasang dan cek: `npm install` lalu `npm run validate`.
4. Jalankan: `npm run dev`, buka `http://localhost:3000` dan login di `/admin`.

## 3. Vercel

1. Import repositori di [vercel.com](https://vercel.com). Next.js terdeteksi otomatis, tanpa setting build.
2. Tambahkan semua variabel di tabel atas di Settings, Environment Variables (Production dan Preview). Nilai publik aman sebagai Config, service role key dan cron secret perlakukan sebagai rahasia.
3. Function berjalan di Singapore (`regions: ["sin1"]` di `vercel.json`), dekat dengan Supabase.
4. Deploy. Lalu tambahkan domain di Settings, Domains dan isi `NEXT_PUBLIC_SITE_URL` dengan domain itu. Redeploy setelah mengubah `NEXT_PUBLIC_*`, karena dibaca saat build.
5. Job terjadwal berjalan di Supabase lewat pg_cron (`0005`), jadi batas cron harian Vercel Hobby tidak masalah. Route `/api/cron/*` tetap bisa dipanggil manual dengan `CRON_SECRET`.

## 4. Turnstile (opsional)

1. Di dashboard Cloudflare, buat widget Turnstile untuk domain Anda.
2. Salin site key dan secret key ke Vercel.
3. Redeploy. Widget muncul di checkout dan form mitra, dan server memverifikasinya.

## 5. Setelah deploy

1. Cek file terekspos: `node scripts/check-exposed.mjs https://domain-anda`.
2. Buka beranda, katalog, checkout, dan form mitra di HP.
3. Login di `/admin`, isi pengaturan toko (nomor WhatsApp, rekening atau QRIS, zona ongkir, jam).
4. Buat satu pesanan uji, tandai lunas, tulis ulasan, lalu bersihkan data ujinya di panel admin.
5. Pastikan job harian jalan: `select * from cron.job;` di SQL Editor.

## Pemecahan masalah

| Gejala | Penyebab | Solusi |
|--------|----------|--------|
| `DNS name does not exist` | Project ref salah atau terpotong | Salin ulang Project URL |
| Banner demo masih muncul di produksi | `NEXT_PUBLIC_*` tidak ada saat build | Isi variabel lalu redeploy |
| Login admin selalu gagal | User belum dikonfirmasi, atau tidak ada baris `admin_users` | Konfirmasi email dan masukkan barisnya |
| Secret key 401 | Key baru tidak diterima | Pakai key `service_role` lama |
| Ulasan tidak muncul | `0006` belum dijalankan | Jalankan migrasinya |
| Tombol WhatsApp tanpa nomor | Nomor shift dan nomor utama kosong | Isi di Pengaturan atau Shift |
| Cron tidak jalan | pg_cron belum aktif | Database, Extensions, aktifkan pg_cron, ulangi `0005` |
