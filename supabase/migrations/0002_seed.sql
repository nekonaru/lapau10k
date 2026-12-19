-- Lapau 10.000 seed data
-- Safe to run more than once.

insert into public.categories (nama, slug, urutan) values
  ('Makanan Berat', 'makanan-berat', 1),
  ('Jajanan', 'jajanan', 2),
  ('Minuman', 'minuman', 3),
  ('Dessert', 'dessert', 4)
on conflict (slug) do nothing;

insert into public.shipping_zones (nama_zona, tarif) values
  ('Padang Barat', 5000),
  ('Padang Timur', 6000),
  ('Padang Utara', 6000),
  ('Padang Selatan', 7000),
  ('Nanggalo', 7000),
  ('Kuranji', 9000),
  ('Pauh', 10000),
  ('Lubuk Begalung', 9000),
  ('Lubuk Kilangan', 11000),
  ('Koto Tangah', 12000),
  ('Bungus Teluk Kabung', 15000)
on conflict (nama_zona) do nothing;

insert into public.admin_shifts (nama_shift, no_wa, jam_mulai, jam_selesai, aktif) values
  ('Pagi', '', '08:00', '15:00', true),
  ('Sore', '', '15:00', '21:00', true);

insert into public.settings (key, value) values
  ('nama_toko', 'Lapau 10.000'),
  ('tagline', 'Pusat kuliner serba Rp10.000'),
  ('alamat_toko', ''),
  ('no_wa_utama', ''),
  ('jam_buka', '08:00'),
  ('jam_tutup', '21:00'),
  ('batas_pesanan', '20:00'),
  ('minimal_porsi', '3'),
  ('gratis_ongkir_min', '10'),
  ('batas_bayar_menit', '180'),
  ('gelombang_antar', '11:00,15:00,18:00'),
  ('bank_nama', ''),
  ('bank_no_rekening', ''),
  ('rekening_atas_nama', ''),
  ('qris_url', ''),
  ('toko_buka', '1')
on conflict (key) do nothing;
