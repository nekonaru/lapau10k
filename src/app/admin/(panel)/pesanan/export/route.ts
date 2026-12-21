import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase belum dikonfigurasi" }, { status: 503 });
  }

  const params = new URL(request.url).searchParams;
  const bayar = params.get("bayar");
  const proses = params.get("proses");
  const q = params.get("q")?.replace(/[(),%]/g, " ").trim();

  let query = supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (bayar) query = query.eq("status_pembayaran", bayar);
  if (proses) query = query.eq("status_pesanan", proses);
  if (q) {
    query = query.or(
      `kode.ilike.%${q}%,nama_pembeli.ilike.%${q}%,no_hp.ilike.%${q}%`,
    );
  }
  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: "Gagal membaca pesanan." }, { status: 500 });
  }

  const orders = (data ?? []) as Order[];
  const csv = toCsv([
    [
      "Kode",
      "Tanggal",
      "Nama",
      "No HP",
      "Alamat",
      "Patokan",
      "Link peta",
      "Metode",
      "Jam antar",
      "Subtotal",
      "Ongkir",
      "Kode unik",
      "Total",
      "Status pembayaran",
      "Status pesanan",
      "Catatan pembeli",
      "Catatan admin",
    ],
    ...orders.map((order) => [
      order.kode,
      order.created_at,
      order.nama_pembeli,
      order.no_hp,
      order.alamat,
      order.patokan,
      order.link_peta,
      order.metode_antar,
      order.jam_antar,
      order.subtotal,
      order.ongkir,
      order.kode_unik,
      order.total,
      order.status_pembayaran,
      order.status_pesanan,
      order.catatan,
      order.catatan_admin,
    ]),
  ]);

  const tanggal = new Date().toISOString().slice(0, 10);
  // The BOM makes Excel read Indonesian characters correctly.
  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pesanan-${tanggal}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
