import { formatRupiah } from "@/lib/format";
import type { Order, OrderItem } from "@/lib/types";

export function normalizePhone(input: string | null | undefined): string {
  if (!input) return "";
  const digits = input.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  if (digits.startsWith("62")) return digits;
  return digits;
}

export function waLink(
  phone: string | null | undefined,
  message: string,
): string | null {
  const normalized = normalizePhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildOrderMessage(
  order: Order,
  items: OrderItem[],
  statusUrl?: string,
): string {
  const lines: string[] = [
    "Halo, saya mau pesan.",
    `Kode: ${order.kode}`,
    `Nama: ${order.nama_pembeli}`,
    `No HP: ${order.no_hp}`,
    `Alamat: ${order.alamat}${order.patokan ? ` (${order.patokan})` : ""}`,
    "Pesanan:",
  ];
  for (const item of items) {
    lines.push(
      `- ${item.nama_snapshot} x${item.qty} = ${formatRupiah(item.harga_snapshot * item.qty)}`,
    );
  }
  if (order.metode_antar === "ambil") {
    lines.push("Pengiriman: Ambil di tempat");
  } else {
    lines.push(
      `Ongkir: ${formatRupiah(order.ongkir)}${order.jam_antar ? ` (antar ${order.jam_antar})` : ""}`,
    );
  }
  lines.push(`Total transfer: ${formatRupiah(order.total)}`);
  if (statusUrl) lines.push(`Cek status: ${statusUrl}`);
  lines.push("Saya akan transfer, bukti menyusul.");
  return lines.join("\n");
}

export function buildPartnerMessage(input: {
  namaMitra: string;
  noWa: string;
  namaProduk: string;
  jenisProduk: string;
  hasil: string;
  skor: number;
}): string {
  return [
    "Halo, saya mau mengajukan produk titipan.",
    `Nama mitra: ${input.namaMitra}`,
    `No WA: ${input.noWa}`,
    `Produk: ${input.namaProduk} (${input.jenisProduk})`,
    `Hasil validasi: ${input.hasil} (skor ${input.skor.toFixed(2)})`,
    "Detail lengkap sudah saya isi di website.",
  ].join("\n");
}
