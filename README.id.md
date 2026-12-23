<div align="center">
  <h1>Lapau 10.000: Katalog Produk Titipan UMKM</h1>
  <p><b>Website katalog dan pemesanan mobile-first untuk pusat kuliner serba Rp10.000,<br/>
  tempat mitra UMKM menitipkan produknya dan satu jenis produk hanya milik satu mitra.</b></p>

  <a href="https://github.com/nekonaru/lapau10k/releases"><img src="https://img.shields.io/github/v/release/nekonaru/lapau10k?style=flat-square&color=blue" alt="Release" /></a>
  <a href="https://github.com/nekonaru/lapau10k/actions/workflows/ci.yml"><img src="https://github.com/nekonaru/lapau10k/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Platform-Web-E8621D?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square" alt="Status" />
</div>

<br />

[English](README.md) | **Bahasa Indonesia**

> [!NOTE]
> Tanpa kredensial Supabase, website berjalan dalam mode demo dengan data contoh, jadi cukup Node.js untuk mencobanya. Login admin, pesanan tersimpan, dan unggah file butuh project Supabase, lihat Konfigurasi.

---

## Daftar Isi

- [Tentang](#tentang)
- [Screenshot](#screenshot)
- [Fitur](#fitur)
- [Kebutuhan](#kebutuhan)
- [Instalasi](#instalasi)
- [Penggunaan](#penggunaan)
- [Konfigurasi](#konfigurasi)
- [Struktur Proyek](#struktur-proyek)
- [Pengembangan](#pengembangan)
- [Pengujian](#pengujian)
- [Integrasi Berkelanjutan](#integrasi-berkelanjutan)
- [FAQ](#faq)
- [Penulis](#penulis)
- [Penafian](#penafian)

---

## Tentang

**Lapau 10.000** adalah sistem katalog dan pemesanan web untuk pusat kuliner yang menjual setiap porsi seharga Rp10.000. Mitra UMKM menitipkan makanan dan minuman, halaman publik menampilkan menu hari ini beserta stok harian, dan pembeli bisa memesan tanpa mengetik semuanya di WhatsApp. Setiap pesanan disimpan ke database lebih dulu, lalu diteruskan ke WhatsApp dengan pesan yang sudah terisi, jadi pembeli yang tidak jadi menekan kirim tetap tercatat. Admin mengelola pesanan, pembayaran, menu harian, pengajuan mitra, dan pembayaran komisi dari satu panel. Produk baru dicocokkan dengan katalog memakai kemiripan trigram, sehingga satu jenis produk hanya bisa dimiliki satu mitra.

---

## Screenshot

| Beranda | Katalog | Dashboard admin |
|:---:|:---:|:---:|
| ![Beranda](docs/screenshots/beranda.png) | ![Katalog](docs/screenshots/katalog.png) | ![Dashboard admin](docs/screenshots/admin-dashboard.png) |
| Halaman utama | Katalog dengan filter instan | Dashboard admin |

---

## Fitur

### Katalog publik

| Fitur | Deskripsi |
|-------|-----------|
| **Menu hari ini** | Hanya produk yang ditandai tersedia hari ini dan masih ada stok yang tampil di katalog |
| **Pencarian dan kategori** | Cari berdasarkan nama atau jenis produk, saring per kategori |
| **Detail produk** | Foto, deskripsi, nama mitra, harga, stok hari ini, dan produk terkait |
| **Keranjang tanpa login** | Keranjang tersimpan di browser, pembeli tidak perlu akun |
| **Lacak pesanan** | Link berisi kode dan token rahasia menampilkan status satu pesanan tanpa membuka pesanan lain |
| **Halaman mitra** | Form pengajuan yang langsung menampilkan hasil validasi |

### Pemesanan dan pengiriman

| Fitur | Deskripsi |
|-------|-----------|
| **Total dihitung server** | Subtotal, ongkir zona, dan kode unik transfer dihitung di Postgres, bukan di browser |
| **Penguncian stok** | Stok dicek dan ditahan dalam satu transaksi, dua pembeli tidak bisa mengambil porsi terakhir |
| **Antar atau ambil** | Antar GoSend per gelombang dengan tarif per zona, atau ambil di tempat tanpa ongkir |
| **Serah terima WhatsApp** | Pesan pesanan sudah terisi untuk admin shift yang bertugas, lengkap dengan link status |
| **Job kedaluwarsa** | Pesanan yang belum dibayar kedaluwarsa terjadwal dan stoknya dikembalikan |
| **Reset harian** | Cron mengembalikan stok hari ini dari stok default tiap produk setiap pagi |
| **Batas pesanan belum bayar** | Satu nomor HP tidak bisa mengunci stok dengan banyak pesanan belum dibayar |

### Pengajuan mitra

| Fitur | Deskripsi |
|-------|-----------|
| **Normalisasi teks** | Huruf kecil, tanda baca dibuang, kata pemanis seperti "enak" dan "premium" dihapus |
| **Pencocokan trigram** | `pg_trgm` membandingkan nama dan jenis produk dengan katalog, dibobot kategori |
| **Tiga hasil** | Skor rendah lolos, skor menengah ditandai untuk cek manual, skor tinggi atau jenis sama persis ditolak |
| **Tanpa bocor identitas** | Pesan penolakan menampilkan nama produk yang bentrok, bukan mitra lain |
| **Antrean review admin** | Terima membuat mitra dan draf produk, tolak menyimpan alasan |
| **Cek yang sama untuk admin** | Menambah produk di panel admin menjalankan pemeriksaan duplikat yang sama |

### Ulasan

| Fitur | Deskripsi |
|-------|-----------|
| **Ulasan pembeli terverifikasi** | Pesanan yang sudah dibayar bisa mengulas tiap produk sekali dan toko sekali, memakai kode pesanan dan token |
| **Ulasan terbuka** | Pengunjung bisa mengulas produk atau toko tanpa memesan; langsung tampil, dengan mode persetujuan opsional |
| **Ulasan di beranda** | Ulasan terbaru produk dan toko tampil di halaman utama |
| **Rating produk** | Rata-rata bintang di kartu produk, halaman detail, dan halaman ulasan khusus |
| **Rating toko** | Tampil di beranda dan halaman tentang hanya bila ada ulasan nyata |
| **Moderasi admin** | Sembunyikan, tampilkan, atau hapus ulasan, plus rating per produk |

### Panel admin

| Fitur | Deskripsi |
|-------|-----------|
| **Pesanan** | Filter, detail pesanan, tandai lunas, ubah status, batalkan dengan pengembalian stok |
| **Bantuan GoSend** | Salin data pengiriman dan buka balasan WhatsApp ke pembeli |
| **Ekspor CSV** | Unduh daftar pesanan yang sedang difilter sebagai CSV untuk pembukuan |
| **Bukti transfer** | Unggah bukti transfer per pesanan, tersimpan privat |
| **Produk dan kategori** | Tambah, ubah, arsipkan, unggah foto, tetapkan jenis produk baku |
| **Menu harian** | Toggle ketersediaan cepat, stok hari ini, salin teks menu untuk dibagikan |
| **Pembayaran mitra** | Rekap bulanan per mitra dari pesanan dibayar, tandai ditransfer dengan bukti |
| **Shift** | Nomor WhatsApp dan jam kerja per shift, satu akun login per shift |
| **Pengaturan** | Info toko, jam, minimal pesanan, ambang gratis ongkir, rekening, QRIS, dan tarif zona |

### Keamanan dan data

| Fitur | Deskripsi |
|-------|-----------|
| **Auth dan RLS** | Supabase Auth untuk admin dan Row Level Security di semua tabel |
| **Uang hanya di server** | Browser tidak pernah menentukan harga atau total |
| **Pencarian status privat** | Data pesanan dibaca lewat fungsi yang wajib kode dan token |
| **Batas penyalahgunaan** | Turnstile di form publik, batas pesanan belum bayar per nomor, batas tipe dan ukuran unggahan |
| **Snapshot harga** | Item pesanan menyimpan snapshot nama dan harga, riwayat tetap benar setelah produk diubah |
| **Halaman privasi** | Kebijakan singkat yang hanya mencakup data yang benar-benar dikumpulkan |

---

## Kebutuhan

| Dependensi | Versi Minimum | Catatan |
|------------|---------------|---------|
| **Node.js** | 24 (diuji) | Rilis LTS, dibutuhkan untuk menjalankan dan build |
| **npm** | 11 | Terpasang bersama Node.js |
| **Project Supabase** | Tier gratis cukup | Opsional: dibutuhkan untuk data nyata, login admin, dan unggahan |
| **Cloudflare Turnstile** | Opsional | Proteksi form, dilewati bila key kosong |

> [!TIP]
> Hanya ingin melihat-lihat? Mode demo cukup butuh Node.js dan npm. Katalog, keranjang, dan checkout bisa dibuka dengan data contoh.

### Belum pernah pakai terminal? Mulai di sini

<details>
<summary><b>Cara membuka terminal di Windows</b></summary>

1. Tekan tombol **Windows**, ketik `PowerShell`, lalu tekan **Enter**
2. Jendela biru terbuka. Di situlah perintah diketik
3. Setiap perintah `npm ...` atau `git ...` di panduan ini diketik di sana, lalu tekan **Enter**

</details>

---

## Instalasi

### Opsi A: Jalankan mode demo (paling mudah)

1. Clone repositori (lihat langkah 1 di bawah)
2. Pasang dependensi dengan `npm install`
3. Jalankan dengan `npm run dev`
4. Buka `http://localhost:3000`

> [!NOTE]
> Mode demo memakai produk contoh dari `src/lib/demo/data.ts` dan menyimpan pesanan di memori. Gunanya untuk mencoba alur, bukan untuk pesanan nyata.

### Opsi B: Setup lengkap dengan Supabase (untuk pemakaian nyata)

#### 1. Ambil kode proyek

<details>
<summary><b>Git sudah terpasang</b></summary>

```bash
git clone https://github.com/nekonaru/lapau10k.git
cd lapau10k
```

</details>

<details>
<summary><b>Belum punya Git</b></summary>

1. Buka halaman repositori di GitHub
2. Klik tombol hijau **`Code`**, pilih **`Download ZIP`**
3. Ekstrak ZIP ke folder pilihanmu
4. Di terminal, masuk ke folder hasil ekstrak, misalnya:

```bash
cd Downloads/lapau10k-main
```

</details>

#### 2. Pasang dependensi dan verifikasi

```bash
npm install
npm run validate
```

> [!IMPORTANT]
> `npm run validate` menjalankan lint, typecheck, dan tes. Perintah ini harus selesai tanpa error sebelum lanjut.

#### 3. Konfigurasi Supabase

1. Buat project di [supabase.com](https://supabase.com)
2. Salin `.env.example` menjadi `.env.local` dan isi URL serta anon key Supabase
3. Jalankan migrasi di `supabase/migrations/` secara berurutan, lihat [`supabase/README.md`](supabase/README.md)
4. Buat user admin di Supabase Auth lalu hubungkan di `admin_users` (SQL ada di panduan yang sama)

#### 4. Jalankan aplikasi

```bash
npm run dev
```

Website terbuka di `http://localhost:3000` dan panel admin di `http://localhost:3000/admin`.

Runbook deploy lengkap (Supabase, Vercel, Turnstile, pemecahan masalah) ada di [`docs/DEPLOY.id.md`](docs/DEPLOY.id.md).

---

## Penggunaan

### Pertama kali

1. Jalankan `npm run dev`
2. Buka `http://localhost:3000` untuk melihat katalog
3. Buka `http://localhost:3000/admin` untuk panel admin (butuh Supabase)
4. Isi pengaturan toko di **Pengaturan**: nomor WhatsApp, rekening atau QRIS, zona ongkir, jam buka

> [!NOTE]
> Tampilan admin memakai Bahasa Indonesia karena dipakai staf toko. Situs publiknya juga berbahasa Indonesia.

### Pemakaian sehari-hari

- **Pembeli:** pilih produk, buka keranjang, checkout dengan antar atau ambil, lalu transfer dan kirim bukti di chat WhatsApp
- **Admin pagi:** cek stok hari ini, tandai produk yang habis, pastikan menu siap
- **Admin siang:** konfirmasi pembayaran, salin data pengiriman untuk GoSend, ubah pesanan ke diproses, dikirim, selesai
- **Admin mingguan atau bulanan:** buka **Rekap pembayaran**, pilih periode, transfer bagian tiap mitra lalu tandai selesai

---

## Konfigurasi

| Variabel | Kegunaan |
|----------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key publik, aman di browser karena RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Hanya server, dipakai endpoint cron, tidak pernah diekspos |
| `NEXT_PUBLIC_SITE_URL` | URL situs resmi untuk link status dan Open Graph |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Widget Turnstile, opsional |
| `TURNSTILE_SECRET_KEY` | Verifikasi Turnstile, opsional |
| `CRON_SECRET` | Rahasia Bearer untuk endpoint cron |

> [!NOTE]
> Nilai bisnis (rekening, gambar QRIS, zona ongkir, jam buka, minimal pesanan, ambang gratis ongkir, batas bayar) disimpan di database dan diubah di `/admin/pengaturan`, bukan di environment.

---

## Struktur Proyek

```
lapau10000/
├── src/
│   ├── app/
│   │   ├── (publik)/               # halaman publik: beranda, katalog, keranjang, checkout, status, mitra
│   │   ├── admin/
│   │   │   ├── (panel)/            # halaman admin yang dijaga login
│   │   │   └── login/
│   │   ├── api/cron/              # endpoint kedaluwarsa dan reset stok harian
│   │   ├── globals.css            # tema Tailwind dan warna merek
│   │   └── layout.tsx
│   ├── components/                # komponen UI, keranjang, checkout, mitra, dan admin
│   └── lib/
│       ├── data/                  # query Supabase dan pintu masuk data
│       ├── demo/                  # data contoh untuk mode demo
│       ├── supabase/              # client server dan service role
│       ├── similarity.ts          # normalisasi dan skor trigram
│       └── whatsapp.ts            # normalisasi nomor dan penyusun pesan
├── supabase/
│   ├── migrations/                # skema, RLS, fungsi, seed, job cron
│   └── README.md                  # langkah setup Supabase
├── docs/
│   ├── DEPLOY.md                  # runbook deploy (Inggris)
│   ├── DEPLOY.id.md               # runbook deploy (Bahasa Indonesia)
│   └── screenshots/               # screenshot README
├── tests/                         # unit test Vitest
├── scripts/smoke.mjs              # menjalankan app lalu mengecek halaman utama
├── README.md                      # dokumentasi utama (Inggris)
└── README.id.md                   # dokumentasi (Bahasa Indonesia)
```

---

## Pengembangan

### Menambah halaman publik

1. Buat folder di bawah `src/app/(publik)/`
2. Ambil data di halaman atau lewat helper di `src/lib/data/`
3. Tambahkan link ke header atau footer bila perlu masuk navigasi
4. Jalankan `npm run validate`

### Mengubah skema database

1. Tambah file bernomor baru di `supabase/migrations/`
2. Terapkan ke project Supabase dan sesuaikan policy RLS di file yang sama
3. Perbarui tipe yang cocok di `src/lib/types.ts`
4. Jalankan `npm run validate`

> [!WARNING]
> `.next/` dan `next-env.d.ts` adalah file hasil generate. Jangan diedit manual.

---

## Pengujian

Verifikasi sebelum setiap push, semuanya harus bersih:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run smoke
```

| Pemeriksaan | Syarat |
|-------------|--------|
| `npm run lint` | Nol error (ESLint dengan `eslint-config-next`) |
| `npm run typecheck` | Tidak ada error TypeScript |
| `npm test` | Seluruh suite Vitest lulus |
| `npm run build` | Build produksi berhasil |
| `npm run smoke` | App hasil build menyala dan halaman utama mengembalikan 200 |

Aturan lint ada di `eslint.config.mjs`. Unit test mencakup format uang, hitungan keranjang, pesan WhatsApp, dan skor kemiripan.

---

## Integrasi Berkelanjutan

| Workflow | Kegunaan |
|----------|----------|
| `ci.yml` | Menjalankan lint, typecheck, tes, build, dan smoke pada setiap push ke main dan setiap pull request |

---

## FAQ

<details>
<summary><b>Perlu Supabase untuk mencoba website?</b></summary>

Tidak. Tanpa kredensial Supabase, halaman publik berjalan dalam mode demo dengan produk contoh. Login admin, pesanan tersimpan, dan unggahan butuh project Supabase.

</details>

<details>
<summary><b>Di mana mengubah tarif ongkir?</b></summary>

Panel admin, **Pengaturan**, lalu tabel zona ongkir. Tiap zona adalah satu kecamatan dengan tarifnya sendiri. Di halaman yang sama ada minimal pesanan dan ambang gratis ongkir.

</details>

<details>
<summary><b>Bagaimana cek duplikat produk bekerja?</b></summary>

Nama dan jenis produk dinormalisasi (huruf kecil, tanda baca dan kata pemanis dihapus), lalu dibandingkan dengan katalog memakai kemiripan `pg_trgm`. Di bawah 0,4 lolos, 0,4 sampai 0,7 ditandai untuk cek manual, di atas 0,7 atau jenis sama persis ditolak. Ambangnya disetel dari pengajuan nyata.

</details>

<details>
<summary><b>Kenapa WhatsApp tidak terkirim otomatis?</b></summary>

Website memakai link gratis `wa.me`, jadi pembeli harus menekan kirim di WhatsApp. Karena itu pesanan disimpan ke database lebih dulu dan admin selalu bisa menindaklanjuti dari panel.

</details>

<details>
<summary><b>Bagaimana membuat akun admin lain?</b></summary>

Buat user di Supabase Auth, lalu masukkan baris di `admin_users` dengan id user itu dan sebuah shift. Tiap shift bisa punya login sendiri, jadi tindakan bisa dilacak. SQL-nya ada di `supabase/README.md`.

</details>

<details>
<summary><b>Apakah pembayaran online sudah didukung?</b></summary>

Belum. Tahap satu memakai transfer manual dengan bukti WhatsApp, dan Xendit bisa ditambahkan nanti. `mark_order_paid` adalah satu-satunya fungsi yang mengubah status pembayaran, jadi webhook Xendit nanti bisa memanggil fungsi yang sama.

</details>

---

## Penulis

<div align="center">

| [![Nicolas Dwi Dharma](https://github.com/nekonaru.png?size=100)](https://github.com/nekonaru) |
|:---:|
| **Nicolas Dwi Dharma** |
| [github.com/nekonaru](https://github.com/nekonaru) |

</div>

---

## Penafian

Lapau 10.000 adalah proyek independen dan tidak berafiliasi dengan, atau didukung oleh, Supabase, Vercel, Cloudflare, GoSend, Xendit, maupun WhatsApp.
