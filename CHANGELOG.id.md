# Catatan Perubahan

## v1.4.0

Ulasan kini tampil di beranda, dan ulasan terbuka langsung tampil secara default.

### Fitur baru

- **Ulasan di beranda.** Ulasan terbaru produk dan toko tampil di halaman utama beserta targetnya.
- **Saklar moderasi ulasan.** Ulasan terbuka langsung tampil secara default; pemilik bisa mewajibkan persetujuan dari Pengaturan.

### Peningkatan

- **Umpan balik lebih jelas.** Form ulasan memberi tahu apakah ulasan sudah tampil atau menunggu persetujuan.
- **Polesan antarmuka.** Timeline pesanan lebih jelas, kotak beli produk menempel di desktop, dan petunjuk gratis ongkir di ringkasan checkout.

## v1.3.0

Ulasan terbuka: siapa pun bisa mengulas produk atau UMKM dari website, dengan persetujuan admin.

### Fitur baru

- **Ulasan terbuka.** Halaman produk dan halaman tentang punya form ulasan publik yang bisa dipakai tanpa pesanan. Ulasan ini menunggu persetujuan admin.
- **Sumber ulasan.** Daftar ulasan admin menampilkan apakah ulasan berasal dari pesanan atau ditulis tanpa pesanan.

### Peningkatan

- **Batas spam.** Kuota per jam per nama dan per situs, plus Turnstile bila dikonfigurasi.

## v1.2.0

Tampilan yang lebih hangat dan khas dengan pasangan huruf baru dan motion berbasis scroll.

### Fitur baru

- **Tipografi merek.** Fraunces untuk judul dan Plus Jakarta Sans untuk teks isi.

### Peningkatan

- **Reveal berbasis scroll.** Bagian halaman muncul saat masuk viewport tanpa JavaScript, dan tetap statis saat reduced motion atau browser tidak mendukung.
- **Mikro-interaksi.** Badge keranjang memantul, tab bar bawah memberi feedback tekan, transisi halaman lebih halus.
- **Pipeline CSS standar.** Tailwind lewat PostCSS, bukan loader Turbopack.

## v1.1.5

Route konfirmasi auth standar untuk link email.

### Fitur baru

- **Route konfirmasi auth.** `/auth/confirm` memverifikasi link token email Supabase (konfirmasi, magic link, reset) dan memulai sesi dengan aman.

## v1.1.4

Petunjuk lebih jelas soal di mana dan kapan ulasan muncul.

### Peningkatan

- **Petunjuk ulasan.** Halaman sukses, halaman status pesanan, dan daftar ulasan admin kini menjelaskan bahwa ulasan terbuka setelah pembayaran, di halaman status pesanan.

## v1.1.3

Polesan panel admin dan runbook deploy lengkap.

### Fitur baru

- **Runbook deploy.** Panduan langkah demi langkah untuk Supabase, Vercel, dan Turnstile, dalam bahasa Inggris dan Indonesia, di folder `docs/`.

### Peningkatan

- **Polesan panel admin.** Kartu dashboard lebih jelas, aksi cepat, sidebar sticky, pintasan "Lihat toko", dan tabel lebih lebar di layar kecil.

## v1.1.2

Ekspor pesanan CSV dan unggahan foto yang lebih aman.

### Fitur baru

- **Ekspor pesanan CSV.** Admin mengunduh daftar pesanan yang sedang difilter sebagai CSV siap untuk Excel atau Google Sheets.

### Peningkatan

- **Pemrosesan foto.** Setiap unggahan dikodekan ulang ke WebP, dibatasi 1600 px, dan dibersihkan dari EXIF serta data GPS sebelum disimpan.

## v1.1.1

Filter katalog instan dan relasi ulasan yang lebih ketat.

### Peningkatan

- **Filter katalog instan.** Pencarian dan chip kategori menyaring produk di browser tanpa reload.
- **Relasi ulasan diperketat.** Produk yang punya ulasan tidak bisa dihapus, jadi product id kosong selalu berarti ulasan toko.

## v1.1.0

Ulasan pembeli terverifikasi untuk tiap produk dan toko, dengan rating di seluruh katalog.

### Fitur baru

- **Ulasan terverifikasi.** Pesanan yang sudah dibayar bisa mengulas tiap produk sekali dan toko sekali, memakai kode pesanan dan token.
- **Tampilan rating.** Rata-rata bintang muncul di kartu produk, halaman detail, halaman ulasan lengkap, beranda, dan halaman tentang.
- **Moderasi admin.** Admin bisa menyembunyikan, menampilkan, atau menghapus ulasan, dan melihat rating per produk.

### Peningkatan

- **Data publik lebih aman.** Pembacaan ulasan lewat view aman tanpa ID pesanan.

## v1.0.0

Rilis pertama: katalog, pemesanan, validasi mitra, dan panel admin lengkap untuk Lapau 10.000.

### Fitur baru

- **Katalog publik.** Menu hari ini dengan pencarian, filter kategori, detail produk, dan label stok.
- **Keranjang dan checkout.** Keranjang di browser, antar atau ambil, ongkir per zona, total dihitung server, dan kode unik transfer.
- **Serah terima pesanan.** Pesanan disimpan dulu, lalu diteruskan ke WhatsApp dengan pesan terisi dan link status rahasia.
- **Halaman status pesanan.** Pembeli melacak satu pesanan dengan kode dan token, tanpa membuka pesanan lain.
- **Pengajuan mitra.** Form publik dengan validasi duplikat otomatis (normalisasi dan kemiripan trigram) dan tiga hasil: lolos, cek manual, ditolak.
- **Panel admin.** Pesanan, produk, kategori, pengajuan, mitra, rekap komisi, menu harian, shift, dan pengaturan toko.
- **Konfirmasi pembayaran.** Admin menandai pesanan lunas, dan satu fungsi (`mark_order_paid`) siap dipanggil Xendit nanti.
- **Operasional harian.** Reset stok otomatis, kedaluwarsa pesanan belum bayar dengan pengembalian stok, dan nomor WhatsApp per shift.

### Peningkatan

- **Mode demo.** Situs jalan dengan data contoh saat Supabase belum dikonfigurasi, cukup dengan Node.js.
- **Keamanan di server.** Row Level Security di semua tabel, view katalog publik yang menyembunyikan harga mitra, dan input tervalidasi.
- **Zona ongkir Padang.** Sebelas kecamatan dengan tarif yang bisa diubah.
