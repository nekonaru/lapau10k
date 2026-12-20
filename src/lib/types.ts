export type ProductStatus = "aktif" | "habis" | "arsip";
export type PaymentStatus = "menunggu" | "dibayar" | "kedaluwarsa" | "batal";
export type OrderStatus = "baru" | "diproses" | "dikirim" | "selesai" | "batal";
export type SubmissionStatus = "menunggu" | "diterima" | "ditolak";
export type ValidationResult = "lolos" | "abu-abu" | "ditolak";
export type PartnerStatus = "aktif" | "nonaktif";

export interface Category {
  id: string;
  nama: string;
  slug: string;
  urutan: number;
}

export interface Partner {
  id: string;
  nama: string;
  no_wa: string;
  email: string | null;
  alamat: string | null;
  status: PartnerStatus;
  created_at: string;
}

export interface Product {
  id: string;
  partner_id: string | null;
  category_id: string | null;
  nama: string;
  slug: string;
  jenis_produk: string;
  deskripsi: string | null;
  harga_mitra: number;
  harga_jual: number;
  stok_default: number;
  stok_harian: number;
  tersedia_hari_ini: boolean;
  foto_url: string | null;
  status: ProductStatus;
  created_at: string;
  rating_rata?: number | null;
  rating_jumlah?: number;
  categories?: Pick<Category, "id" | "nama" | "slug"> | null;
  partners?: Pick<Partner, "id" | "nama"> | null;
}

export function isProductAvailable(product: Product): boolean {
  return (
    product.status === "aktif" &&
    product.tersedia_hari_ini &&
    product.stok_harian > 0
  );
}

export interface ShippingZone {
  id: string;
  nama_zona: string;
  tarif: number;
}

export interface AdminShift {
  id: string;
  nama_shift: string;
  no_wa: string;
  jam_mulai: string;
  jam_selesai: string;
  aktif: boolean;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  partner_id: string | null;
  nama_snapshot: string;
  harga_snapshot: number;
  harga_mitra_snapshot: number;
  qty: number;
}

export interface Order {
  id: string;
  kode: string;
  token_status: string;
  nama_pembeli: string;
  no_hp: string;
  alamat: string;
  patokan: string | null;
  link_peta: string | null;
  catatan: string | null;
  zona_id: string | null;
  metode_antar: "antar" | "ambil";
  jam_antar: string | null;
  subtotal: number;
  ongkir: number;
  kode_unik: number;
  total: number;
  status_pembayaran: PaymentStatus;
  status_pesanan: OrderStatus;
  expires_at: string;
  paid_at: string | null;
  bukti_url: string | null;
  catatan_admin: string | null;
  created_at: string;
}

export interface OrderStatusView {
  order: Order;
  items: OrderItem[];
  ulasan?: Array<{ product_id: string | null; rating: number }>;
  shift_wa: string | null;
}

export interface Review {
  id: string;
  product_id: string | null;
  rating: number;
  komentar: string | null;
  nama_tampil: string;
  created_at: string;
}

export interface RatingSummary {
  rata_rata: number;
  jumlah: number;
}

export interface SubmissionValidation {
  hasil: ValidationResult;
  skor: number;
  produk_mirip_id: string | null;
  produk_mirip_nama: string | null;
}

export interface PartnerSubmission {
  id: string;
  nama_mitra: string;
  no_wa: string;
  email: string | null;
  alamat: string | null;
  nama_produk: string;
  jenis_produk: string;
  category_id: string | null;
  deskripsi: string | null;
  komposisi: string | null;
  harga: number;
  jumlah_awal: number;
  foto_url: string | null;
  status: SubmissionStatus;
  hasil_validasi: ValidationResult;
  skor_kemiripan: number;
  produk_mirip_id: string | null;
  catatan_admin: string | null;
  created_at: string;
  categories?: Pick<Category, "id" | "nama"> | null;
}

export type SettingsMap = Record<string, string>;

export interface OrderInput {
  nama: string;
  no_hp: string;
  alamat: string;
  patokan: string | null;
  link_peta: string | null;
  catatan: string | null;
  zona_id: string | null;
  metode_antar: "antar" | "ambil";
  jam_antar: string | null;
  items: Array<{ product_id: string; qty: number }>;
}
