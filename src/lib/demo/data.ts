import type {
  AdminShift,
  Category,
  Partner,
  Product,
  Review,
  SettingsMap,
  ShippingZone,
} from "@/lib/types";

export const demoCategories: Category[] = [
  { id: "cat-makanan", nama: "Makanan Berat", slug: "makanan-berat", urutan: 1 },
  { id: "cat-jajanan", nama: "Jajanan", slug: "jajanan", urutan: 2 },
  { id: "cat-minuman", nama: "Minuman", slug: "minuman", urutan: 3 },
  { id: "cat-dessert", nama: "Dessert", slug: "dessert", urutan: 4 },
];

const now = new Date().toISOString();

export const demoPartners: Partner[] = [
  { id: "pt-1", nama: "Dapur Uni Sari", no_wa: "6281111111111", email: null, alamat: "Padang Barat", status: "aktif", created_at: now },
  { id: "pt-2", nama: "Mie Ayam Bang Jum", no_wa: "6281222222222", email: null, alamat: "Padang Timur", status: "aktif", created_at: now },
  { id: "pt-3", nama: "Gorengan Bu Ida", no_wa: "6281333333333", email: null, alamat: "Nanggalo", status: "aktif", created_at: now },
  { id: "pt-4", nama: "Keripik Mama Nia", no_wa: "6281444444444", email: null, alamat: "Kuranji", status: "aktif", created_at: now },
  { id: "pt-5", nama: "Kedai Teh Uni", no_wa: "6281555555555", email: null, alamat: "Padang Utara", status: "aktif", created_at: now },
  { id: "pt-6", nama: "Rumah Bolu Lina", no_wa: "6281666666666", email: null, alamat: "Padang Selatan", status: "aktif", created_at: now },
];

function category(id: string) {
  return demoCategories.find((entry) => entry.id === id) ?? null;
}

function partner(id: string) {
  const found = demoPartners.find((entry) => entry.id === id);
  return found ? { id: found.id, nama: found.nama } : null;
}

function product(input: Omit<Product, "created_at" | "categories" | "partners" | "harga_jual" | "status" | "tersedia_hari_ini" | "stok_default"> & Partial<Pick<Product, "harga_jual" | "status" | "tersedia_hari_ini" | "stok_default">>): Product {
  return {
    harga_jual: 10000,
    status: "aktif",
    tersedia_hari_ini: true,
    stok_default: input.stok_harian,
    created_at: now,
    categories: category(input.category_id ?? ""),
    partners: partner(input.partner_id ?? ""),
    ...input,
  };
}

export const demoProducts: Product[] = [
  product({ id: "prod-ayam-pop", partner_id: "pt-1", category_id: "cat-makanan", nama: "Ayam Pop + Nasi", slug: "ayam-pop-nasi", jenis_produk: "ayam pop", deskripsi: "Ayam pop gurih dengan sambal dan nasi hangat.", harga_mitra: 6500, stok_harian: 12, foto_url: "/demo/makanan.svg" }),
  product({ id: "prod-mie-ayam", partner_id: "pt-2", category_id: "cat-makanan", nama: "Mie Ayam", slug: "mie-ayam", jenis_produk: "mie ayam", deskripsi: "Mie ayam dengan topping ayam kecap dan pangsit goreng.", harga_mitra: 7000, stok_harian: 10, foto_url: "/demo/makanan.svg" }),
  product({ id: "prod-nasi-goreng", partner_id: "pt-1", category_id: "cat-makanan", nama: "Nasi Goreng Kampung", slug: "nasi-goreng-kampung", jenis_produk: "nasi goreng", deskripsi: "Nasi goreng kampung dengan telur mata sapi.", harga_mitra: 6000, stok_harian: 8, foto_url: "/demo/makanan.svg" }),
  product({ id: "prod-pisang-goreng", partner_id: "pt-3", category_id: "cat-jajanan", nama: "Pisang Goreng Keju", slug: "pisang-goreng-keju", jenis_produk: "pisang goreng", deskripsi: "Pisang goreng renyah dengan topping keju.", harga_mitra: 4000, stok_harian: 20, foto_url: "/demo/jajanan.svg" }),
  product({ id: "prod-keripik-pisang", partner_id: "pt-4", category_id: "cat-jajanan", nama: "Keripik Pisang", slug: "keripik-pisang", jenis_produk: "keripik pisang", deskripsi: "Keripik pisang tipis, gurih, dan renyah.", harga_mitra: 3500, stok_harian: 25, foto_url: "/demo/jajanan.svg" }),
  product({ id: "prod-es-teh", partner_id: "pt-5", category_id: "cat-minuman", nama: "Es Teh Manis", slug: "es-teh-manis", jenis_produk: "es teh", deskripsi: "Teh manis dingin, segar.", harga_mitra: 2500, stok_harian: 30, foto_url: "/demo/minuman.svg" }),
  product({ id: "prod-es-jeruk", partner_id: "pt-5", category_id: "cat-minuman", nama: "Es Jeruk Peras", slug: "es-jeruk-peras", jenis_produk: "es jeruk", deskripsi: "Jeruk peras asli dengan es.", harga_mitra: 3000, stok_harian: 18, foto_url: "/demo/minuman.svg" }),
  product({ id: "prod-bolu-pandan", partner_id: "pt-6", category_id: "cat-dessert", nama: "Bolu Kukus Pandan", slug: "bolu-kukus-pandan", jenis_produk: "bolu kukus", deskripsi: "Bolu kukus lembut aroma pandan.", harga_mitra: 4500, stok_harian: 15, foto_url: "/demo/dessert.svg" }),
];

export const demoZones: ShippingZone[] = [
  { id: "z-1", nama_zona: "Padang Barat", tarif: 5000 },
  { id: "z-2", nama_zona: "Padang Timur", tarif: 6000 },
  { id: "z-3", nama_zona: "Padang Utara", tarif: 6000 },
  { id: "z-4", nama_zona: "Padang Selatan", tarif: 7000 },
  { id: "z-5", nama_zona: "Nanggalo", tarif: 7000 },
  { id: "z-6", nama_zona: "Kuranji", tarif: 9000 },
  { id: "z-7", nama_zona: "Pauh", tarif: 10000 },
  { id: "z-8", nama_zona: "Lubuk Begalung", tarif: 9000 },
  { id: "z-9", nama_zona: "Lubuk Kilangan", tarif: 11000 },
  { id: "z-10", nama_zona: "Koto Tangah", tarif: 12000 },
  { id: "z-11", nama_zona: "Bungus Teluk Kabung", tarif: 15000 },
];

export const demoShifts: AdminShift[] = [
  { id: "shift-pagi", nama_shift: "Pagi", no_wa: "", jam_mulai: "08:00", jam_selesai: "15:00", aktif: true },
  { id: "shift-sore", nama_shift: "Sore", no_wa: "", jam_mulai: "15:00", jam_selesai: "21:00", aktif: true },
];

export const demoReviews: Review[] = [
  {
    id: "rev-1",
    product_id: "prod-ayam-pop",
    rating: 5,
    komentar: "Ayamnya gurih, sambalnya pas. Harga seragam memang enak.",
    nama_tampil: "Sari",
    created_at: now,
  },
  {
    id: "rev-2",
    product_id: "prod-mie-ayam",
    rating: 4,
    komentar: "Mie ayamnya mantap, porsi pas untuk satu orang.",
    nama_tampil: "Budi",
    created_at: now,
  },
  {
    id: "rev-3",
    product_id: "prod-es-teh",
    rating: 5,
    komentar: "Es teh segar, manisnya pas.",
    nama_tampil: "Nia",
    created_at: now,
  },
  {
    id: "rev-4",
    product_id: null,
    rating: 5,
    komentar: "Pelayanan cepat, semua serba sepuluh ribu.",
    nama_tampil: "Rahmat",
    created_at: now,
  },
  {
    id: "rev-5",
    product_id: null,
    rating: 4,
    komentar: "Pesanan antar rapi, kurir cepat.",
    nama_tampil: "Dewi",
    created_at: now,
  },
];

export const demoSettings: SettingsMap = {
  nama_toko: "Lapau 10.000",
  tagline: "Pusat kuliner serba Rp10.000",
  alamat_toko: "Alamat toko belum diatur",
  no_wa_utama: "6280000000000",
  jam_buka: "08:00",
  jam_tutup: "21:00",
  batas_pesanan: "20:00",
  minimal_porsi: "3",
  gratis_ongkir_min: "10",
  batas_bayar_menit: "180",
  gelombang_antar: "11:00,15:00,18:00",
  bank_nama: "Bank Contoh",
  bank_no_rekening: "0000000000",
  rekening_atas_nama: "Lapau 10.000",
  qris_url: "",
  toko_buka: "1",
};
