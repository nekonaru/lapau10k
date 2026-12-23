import Link from "next/link";
import { OrderBadge, PaymentBadge } from "@/components/order-status-badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatDateTime, formatRupiah } from "@/lib/format";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Pesanan" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ bayar?: string; proses?: string; q?: string }>;
}) {
  const { bayar, proses, q } = await searchParams;
  const { supabase } = await requireAdminContext();

  let query = supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (bayar) query = query.eq("status_pembayaran", bayar);
  if (proses) query = query.eq("status_pesanan", proses);
  const safeQ = q?.replace(/[(),%]/g, " ").trim();
  if (safeQ) {
    query = query.or(
      `kode.ilike.%${safeQ}%,nama_pembeli.ilike.%${safeQ}%,no_hp.ilike.%${safeQ}%`,
    );
  }
  const { data } = await query;
  const orders = (data ?? []) as Order[];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold">Pesanan</h1>
        <p className="text-sm text-brown/60">
          Antrean utama: menunggu pembayaran dan yang sudah dibayar.
        </p>
      </div>

      <form method="get" className="flex flex-wrap gap-2 rounded-2xl border border-brown/10 bg-white p-3">
        <Input name="q" defaultValue={q ?? ""} placeholder="Cari kode, nama, HP" className="max-w-56" />
        <Select name="bayar" defaultValue={bayar ?? ""} className="max-w-52">
          <option value="">Semua pembayaran</option>
          <option value="menunggu">Menunggu</option>
          <option value="dibayar">Dibayar</option>
          <option value="kedaluwarsa">Kedaluwarsa</option>
          <option value="batal">Batal</option>
        </Select>
        <Select name="proses" defaultValue={proses ?? ""} className="max-w-52">
          <option value="">Semua status</option>
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="dikirim">Dikirim</option>
          <option value="selesai">Selesai</option>
          <option value="batal">Batal</option>
        </Select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
        <Link href="/admin/pesanan" className="self-center text-sm text-brown/50 hover:text-orange-deep">
          Reset
        </Link>
        <a
          href={`/admin/pesanan/export?${new URLSearchParams({
            ...(bayar ? { bayar } : {}),
            ...(proses ? { proses } : {}),
            ...(q ? { q } : {}),
          }).toString()}`}
          className="ml-auto inline-flex min-h-10 items-center rounded-full bg-brown px-4 text-xs font-semibold text-cream hover:bg-brown-soft"
        >
          Ekspor CSV
        </a>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-brown/10 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-brown/50">
            <tr>
              <th className="px-4 py-2">Kode</th>
              <th className="px-4 py-2">Pembeli</th>
              <th className="px-4 py-2">Metode</th>
              <th className="px-4 py-2">Total</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Dibuat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown/10">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-cream/60">
                <td className="px-4 py-2 font-semibold">
                  <Link href={`/admin/pesanan/${order.id}`} className="hover:text-orange-deep">
                    {order.kode}
                  </Link>
                </td>
                <td className="px-4 py-2">
                  <p>{order.nama_pembeli}</p>
                  <p className="text-xs text-brown/50">{order.no_hp}</p>
                </td>
                <td className="px-4 py-2">{order.metode_antar === "ambil" ? "Ambil" : "Antar"}</td>
                <td className="px-4 py-2">{formatRupiah(Number(order.total))}</td>
                <td className="px-4 py-2">
                  <div className="flex flex-wrap gap-1">
                    <PaymentBadge status={order.status_pembayaran} />
                    <OrderBadge status={order.status_pesanan} />
                  </div>
                </td>
                <td className="px-4 py-2 text-xs text-brown/50">
                  {formatDateTime(order.created_at)}
                </td>
              </tr>
            ))}
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-brown/50">
                  Tidak ada pesanan.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
