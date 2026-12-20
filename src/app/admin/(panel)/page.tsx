import Link from "next/link";
import { OrderBadge, PaymentBadge } from "@/components/order-status-badge";
import { Badge } from "@/components/ui/badge";
import { requireAdminContext } from "@/lib/auth";
import { formatDateTime, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard admin" };

async function count(
  query: PromiseLike<{ count: number | null; error: unknown }>,
): Promise<number> {
  const result = await query;
  return result.count ?? 0;
}

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdminContext();

  const [menungguBayar, siapKirim, pengajuanBaru, produkAktif, latestOrders, latestSubmissions] =
    await Promise.all([
      count(
        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("status_pembayaran", "menunggu"),
      ),
      count(
        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("status_pembayaran", "dibayar")
          .in("status_pesanan", ["baru", "diproses"]),
      ),
      count(
        supabase
          .from("partner_submissions")
          .select("id", { count: "exact", head: true })
          .eq("status", "menunggu"),
      ),
      count(
        supabase
          .from("products")
          .select("id", { count: "exact", head: true })
          .eq("status", "aktif"),
      ),
      supabase
        .from("orders")
        .select("id, kode, nama_pembeli, total, status_pembayaran, status_pesanan, created_at")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("partner_submissions")
        .select("id, nama_mitra, nama_produk, hasil_validasi, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

  const stats = [
    { label: "Menunggu pembayaran", value: menungguBayar, href: "/admin/pesanan?bayar=menunggu", tone: "bg-orange/10 text-orange-deep" },
    { label: "Dibayar, siap proses", value: siapKirim, href: "/admin/pesanan?bayar=dibayar", tone: "bg-leaf-soft text-leaf" },
    { label: "Pengajuan baru", value: pengajuanBaru, href: "/admin/pengajuan", tone: "bg-brown/10 text-brown" },
    { label: "Produk aktif", value: produkAktif, href: "/admin/produk", tone: "bg-cream-deep text-brown" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-brown/60">
          Ringkasan hari ini. Semua waktu memakai zona Asia/Jakarta.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="rounded-2xl border border-brown/10 bg-white p-4 transition hover:shadow-md"
          >
            <p className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${stat.tone}`}>
              {stat.label}
            </p>
            <p className="mt-3 font-display text-3xl font-bold">{stat.value}</p>
          </Link>
        ))}
      </div>

      <section className="rounded-2xl border border-brown/10 bg-white">
        <div className="flex items-center justify-between border-b border-brown/10 px-4 py-3">
          <h2 className="font-display text-lg font-semibold">Pesanan terbaru</h2>
          <Link href="/admin/pesanan" className="text-sm font-semibold text-orange-deep hover:underline">
            Semua
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-brown/50">
              <tr>
                <th className="px-4 py-2">Kode</th>
                <th className="px-4 py-2">Pembeli</th>
                <th className="px-4 py-2">Total</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brown/10">
              {(latestOrders.data ?? []).map((order) => (
                <tr key={order.id} className="hover:bg-cream/60">
                  <td className="px-4 py-2 font-semibold">
                    <Link href={`/admin/pesanan/${order.id}`} className="hover:text-orange-deep">
                      {order.kode}
                    </Link>
                  </td>
                  <td className="px-4 py-2">{order.nama_pembeli}</td>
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
              {(latestOrders.data ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-brown/50">
                    Belum ada pesanan.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-brown/10 bg-white">
        <div className="flex items-center justify-between border-b border-brown/10 px-4 py-3">
          <h2 className="font-display text-lg font-semibold">Pengajuan mitra terbaru</h2>
          <Link href="/admin/pengajuan" className="text-sm font-semibold text-orange-deep hover:underline">
            Semua
          </Link>
        </div>
        <ul className="divide-y divide-brown/10">
          {(latestSubmissions.data ?? []).map((submission) => (
            <li key={submission.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <div>
                <Link href={`/admin/pengajuan/${submission.id}`} className="font-semibold hover:text-orange-deep">
                  {submission.nama_produk}
                </Link>
                <p className="text-xs text-brown/50">
                  {submission.nama_mitra} - {formatDateTime(submission.created_at)}
                </p>
              </div>
              <Badge
                tone={
                  submission.hasil_validasi === "lolos"
                    ? "leaf"
                    : submission.hasil_validasi === "abu-abu"
                      ? "orange"
                      : "red"
                }
              >
                {submission.hasil_validasi}
              </Badge>
            </li>
          ))}
          {(latestSubmissions.data ?? []).length === 0 ? (
            <li className="px-4 py-8 text-center text-brown/50">Belum ada pengajuan.</li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}
