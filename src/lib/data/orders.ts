import {
  demoProducts,
  demoShifts,
  demoSettings,
  demoZones,
} from "@/lib/demo/data";
import {
  getDemoOrder,
  nextDemoOrderCode,
  saveDemoOrder,
} from "@/lib/demo/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  isProductAvailable,
  type Order,
  type OrderInput,
  type OrderItem,
  type OrderStatusView,
} from "@/lib/types";

export type CreateOrderResult =
  | { ok: true; kode: string; token: string }
  | { ok: false; error: string };

export async function createOrder(input: OrderInput): Promise<CreateOrderResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return createDemoOrder(input);
  const { data, error } = await supabase.rpc("create_order", { payload: input });
  if (error) {
    console.error("create_order failed", { code: error.code });
    return {
      ok: false,
      error:
        error.code === "P0001"
          ? error.message
          : "Pesanan gagal dibuat. Coba lagi atau hubungi admin lewat WhatsApp.",
    };
  }
  const result = data as { kode: string; token: string };
  return { ok: true, kode: result.kode, token: result.token };
}

export async function getOrderStatus(
  kode: string,
  token: string,
): Promise<OrderStatusView | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return getDemoOrder(kode, token);
  const { data, error } = await supabase.rpc("get_order_status", {
    p_kode: kode,
    p_token: token,
  });
  if (error || !data) return null;
  return data as OrderStatusView;
}

async function createDemoOrder(input: OrderInput): Promise<CreateOrderResult> {
  if (input.items.length === 0) return { ok: false, error: "Keranjang kosong." };

  const porsi = input.items.reduce((sum, item) => sum + item.qty, 0);
  const minimal = Number(demoSettings.minimal_porsi) || 0;
  if (input.metode_antar === "antar" && porsi < minimal) {
    return { ok: false, error: `Minimal pemesanan ${minimal} porsi untuk pengiriman.` };
  }

  const items: OrderItem[] = [];
  let subtotal = 0;
  for (const item of input.items) {
    const found = demoProducts.find((entry) => entry.id === item.product_id);
    if (!found) return { ok: false, error: "Produk tidak ditemukan." };
    if (!isProductAvailable(found) || found.stok_harian < item.qty) {
      return { ok: false, error: `Stok ${found.nama} tidak cukup.` };
    }
    subtotal += found.harga_jual * item.qty;
    items.push({
      id: crypto.randomUUID(),
      order_id: "",
      product_id: found.id,
      partner_id: found.partner_id,
      nama_snapshot: found.nama,
      harga_snapshot: found.harga_jual,
      harga_mitra_snapshot: found.harga_mitra,
      qty: item.qty,
    });
  }

  let ongkir = 0;
  if (input.metode_antar === "antar") {
    const zone = demoZones.find((entry) => entry.id === input.zona_id);
    if (!zone) return { ok: false, error: "Pilih zona pengiriman." };
    const freeMin = Number(demoSettings.gratis_ongkir_min) || 0;
    ongkir = subtotal >= freeMin ? 0 : zone.tarif;
  }

  const kodeUnik = Math.floor(Math.random() * 900) + 100;
  const kode = nextDemoOrderCode();
  const token = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  const order: Order = {
    id: crypto.randomUUID(),
    kode,
    token_status: token,
    nama_pembeli: input.nama,
    no_hp: input.no_hp,
    alamat: input.alamat,
    patokan: input.patokan,
    link_peta: input.link_peta,
    catatan: input.catatan,
    zona_id: input.zona_id,
    metode_antar: input.metode_antar,
    jam_antar: input.jam_antar,
    subtotal,
    ongkir,
    kode_unik: kodeUnik,
    total: subtotal + ongkir + kodeUnik,
    status_pembayaran: "menunggu",
    status_pesanan: "baru",
    expires_at: new Date(
      Date.now() + (Number(demoSettings.batas_bayar_menit) || 180) * 60_000,
    ).toISOString(),
    paid_at: null,
    bukti_url: null,
    catatan_admin: null,
    created_at: new Date().toISOString(),
  };
  const shift = demoShifts.find((entry) => entry.aktif) ?? null;
  saveDemoOrder(order, items, shift?.no_wa || demoSettings.no_wa_utama || null);
  return { ok: true, kode, token };
}
