# Catatan Perubahan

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
