import { describe, expect, it } from "vitest";
import {
  buildOrderMessage,
  normalizePhone,
  waLink,
} from "@/lib/whatsapp";
import type { Order, OrderItem } from "@/lib/types";

const order: Order = {
  id: "o1",
  kode: "ORD-20261220-001",
  token_status: "abc",
  nama_pembeli: "Sari",
  no_hp: "6281234567890",
  alamat: "Jl. Mawar 1",
  patokan: "Depan masjid",
  link_peta: null,
  catatan: null,
  zona_id: "z1",
  metode_antar: "antar",
  jam_antar: "15:00",
  subtotal: 20000,
  ongkir: 6000,
  kode_unik: 137,
  total: 26137,
  status_pembayaran: "menunggu",
  status_pesanan: "baru",
  expires_at: "2026-12-20T10:00:00.000Z",
  paid_at: null,
  bukti_url: null,
  catatan_admin: null,
  created_at: "2026-12-20T07:00:00.000Z",
};

const items: OrderItem[] = [
  {
    id: "i1",
    order_id: "o1",
    product_id: "p1",
    partner_id: "pt1",
    nama_snapshot: "Ayam Pop",
    harga_snapshot: 10000,
    harga_mitra_snapshot: 6500,
    qty: 2,
  },
];

describe("normalizePhone", () => {
  it("normalizes Indonesian numbers to 62", () => {
    expect(normalizePhone("0812-3456-7890")).toBe("6281234567890");
    expect(normalizePhone("81234567890")).toBe("6281234567890");
    expect(normalizePhone("+62 812 3456 7890")).toBe("6281234567890");
  });

  it("returns empty for empty input", () => {
    expect(normalizePhone("")).toBe("");
    expect(normalizePhone(null)).toBe("");
  });
});

describe("waLink", () => {
  it("encodes the message", () => {
    const link = waLink("0812", "Halo & pesan");
    expect(link).toBe(
      `https://wa.me/62812?text=${encodeURIComponent("Halo & pesan")}`,
    );
  });

  it("returns null without a number", () => {
    expect(waLink("", "Halo")).toBeNull();
  });
});

describe("buildOrderMessage", () => {
  it("contains the order code, items, shipping and total", () => {
    const message = buildOrderMessage(order, items, "https://lapau.test/pesanan/ORD-20261220-001?token=abc");
    expect(message).toContain("Kode: ORD-20261220-001");
    expect(message).toContain("Ayam Pop x2");
    expect(message).toContain("Ongkir:");
    expect(message).toContain("Total transfer:");
    expect(message).toContain("https://lapau.test/pesanan/ORD-20261220-001?token=abc");
    expect(message).toContain("Saya akan transfer");
  });

  it("marks pickup orders", () => {
    const message = buildOrderMessage(
      { ...order, metode_antar: "ambil", jam_antar: null },
      items,
    );
    expect(message).toContain("Ambil di tempat");
  });
});
