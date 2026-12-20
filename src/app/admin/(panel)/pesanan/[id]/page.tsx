import Link from "next/link";
import { notFound } from "next/navigation";
import {
  batalkanPesanan,
  simpanCatatanAdmin,
  tandaiLunas,
  ubahStatusPesanan,
  unggahBukti,
} from "@/app/admin/(panel)/pesanan/actions";
import { CopyButton } from "@/components/copy-button";
import { OrderBadge, PaymentBadge } from "@/components/order-status-badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatDateTime, formatRupiah, safeHttpUrl } from "@/lib/format";
import type { Order, OrderItem } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata = { title: "Detail pesanan" };

interface HistoryRow {
  id: string;
  status_lama: string | null;
  status_baru: string;
  created_at: string;
  admin_users: { nama: string } | null;
}

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const { supabase } = await requireAdminContext();

  const [{ data: orderData }, { data: itemsData }, { data: historyData }] =
    await Promise.all([
      supabase.from("orders").select("*").eq("id", id).maybeSingle(),
      supabase.from("order_items").select("*").eq("order_id", id),
      supabase
        .from("order_status_history")
        .select("id, status_lama, status_baru, created_at, admin_users(nama)")
        .eq("order_id", id)
        .order("created_at", { ascending: false }),
    ]);

  if (!orderData) notFound();
  const order = orderData as Order;
  const items = (itemsData ?? []) as OrderItem[];
  const history = (historyData ?? []) as unknown as HistoryRow[];

  let buktiUrl: string | null = null;
  if (order.bukti_url) {
    const { data: signed } = await supabase.storage
      .from("bukti")
      .createSignedUrl(order.bukti_url, 3600);
    buktiUrl = signed?.signedUrl ?? null;
  }

  const mapUrl = safeHttpUrl(order.link_peta);
  const gosendText = [
    `Nama: ${order.nama_pembeli}`,
    `HP: ${order.no_hp}`,
    `Alamat: ${order.alamat}`,
    order.patokan ? `Patokan: ${order.patokan}` : null,
    mapUrl ? `Peta: ${mapUrl}` : null,
    `Pesanan: ${order.kode} (${items.reduce((sum, item) => sum + item.qty, 0)} porsi)`,
  ]
    .filter(Boolean)
    .join("\n");

  const buyerWa = waLink(
    order.no_hp,
    `Halo ${order.nama_pembeli}, ini admin Lapau 10.000 mengenai pesanan ${order.kode}.`,
  );

  const closed =
    order.status_pembayaran === "kedaluwarsa" ||
    order.status_pembayaran === "batal";

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/pesanan" className="text-sm text-brown/50 hover:text-orange-deep">
          Kembali ke pesanan
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold">{order.kode}</h1>
          <PaymentBadge status={order.status_pembayaran} />
          <OrderBadge status={order.status_pesanan} />
        </div>
        <p className="text-xs text-brown/50">
          Dibuat {formatDateTime(order.created_at)} - batas bayar{" "}
          {formatDateTime(order.expires_at)}
          {order.paid_at ? ` - dibayar ${formatDateTime(order.paid_at)}` : ""}
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold">Data pembeli dan pengiriman</h2>
              <div className="flex flex-wrap gap-2">
                <CopyButton text={gosendText} label="Salin data GoSend" />
                {buyerWa ? (
                  <a
                    href={buyerWa}
                    className="rounded-full border border-brown/20 px-4 py-1.5 text-sm font-semibold hover:bg-cream"
                  >
                    WhatsApp pembeli
                  </a>
                ) : null}
              </div>
            </div>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-brown/50">Nama</dt>
                <dd className="font-semibold">{order.nama_pembeli}</dd>
              </div>
              <div>
                <dt className="text-brown/50">No HP</dt>
                <dd className="font-semibold">{order.no_hp}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-brown/50">Alamat</dt>
                <dd className="font-semibold">
                  {order.alamat}
                  {order.patokan ? ` (${order.patokan})` : ""}
                </dd>
              </div>
              {mapUrl ? (
                <div className="sm:col-span-2">
                  <dt className="text-brown/50">Titik lokasi</dt>
                  <dd>
                    <a href={mapUrl} target="_blank" rel="noreferrer" className="text-orange-deep underline">
                      Buka peta
                    </a>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-brown/50">Metode</dt>
                <dd className="font-semibold">
                  {order.metode_antar === "ambil"
                    ? "Ambil di tempat"
                    : `Antar ${order.jam_antar ?? ""}`}
                </dd>
              </div>
              {order.catatan ? (
                <div className="sm:col-span-2">
                  <dt className="text-brown/50">Catatan pembeli</dt>
                  <dd>{order.catatan}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">Rincian</h2>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-brown/50">
                <tr>
                  <th className="py-1">Produk</th>
                  <th className="py-1">Qty</th>
                  <th className="py-1">Harga</th>
                  <th className="py-1">Harga mitra</th>
                  <th className="py-1 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brown/10">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2">{item.nama_snapshot}</td>
                    <td className="py-2">{item.qty}</td>
                    <td className="py-2">{formatRupiah(Number(item.harga_snapshot))}</td>
                    <td className="py-2">{formatRupiah(Number(item.harga_mitra_snapshot))}</td>
                    <td className="py-2 text-right">
                      {formatRupiah(Number(item.harga_snapshot) * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-3 space-y-1 border-t border-brown/10 pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-brown/60">Subtotal</dt>
                <dd>{formatRupiah(Number(order.subtotal))}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brown/60">Ongkir</dt>
                <dd>{formatRupiah(Number(order.ongkir))}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brown/60">Kode unik</dt>
                <dd>{order.kode_unik}</dd>
              </div>
              <div className="flex justify-between text-base font-bold">
                <dt>Total</dt>
                <dd className="text-orange-deep">{formatRupiah(Number(order.total))}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">Catatan internal</h2>
            <form action={simpanCatatanAdmin} className="mt-3 space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <Textarea
                name="catatan_admin"
                defaultValue={order.catatan_admin ?? ""}
                className="min-h-20"
                placeholder="Hanya terlihat oleh admin."
              />
              <Button type="submit" variant="outline" size="sm">
                Simpan catatan
              </Button>
            </form>
          </section>

          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">Riwayat status</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {history.map((row) => (
                <li key={row.id} className="flex flex-wrap justify-between gap-2 border-b border-brown/5 pb-2">
                  <span>
                    {row.status_lama ? `${row.status_lama} -> ` : ""}
                    <strong>{row.status_baru}</strong>
                    {row.admin_users?.nama ? ` oleh ${row.admin_users.nama}` : ""}
                  </span>
                  <span className="text-xs text-brown/50">{formatDateTime(row.created_at)}</span>
                </li>
              ))}
              {history.length === 0 ? (
                <li className="text-brown/50">Belum ada riwayat.</li>
              ) : null}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">Pembayaran</h2>
            {order.status_pembayaran === "menunggu" ? (
              <form action={tandaiLunas} className="mt-3">
                <input type="hidden" name="id" value={order.id} />
                <p className="text-xs text-brown/60">
                  Pastikan transfer sudah masuk sebelum menandai lunas.
                </p>
                <Button type="submit" className="mt-2 w-full">
                  Tandai lunas
                </Button>
              </form>
            ) : (
              <p className="mt-2 text-sm text-brown/60">
                {order.status_pembayaran === "dibayar"
                  ? "Pembayaran sudah dikonfirmasi."
                  : "Pesanan sudah ditutup."}
              </p>
            )}

            <div className="mt-4 border-t border-brown/10 pt-3">
              <p className="text-xs font-semibold text-brown/60">Bukti transfer</p>
              {buktiUrl ? (
                <a href={buktiUrl} target="_blank" rel="noreferrer" className="mt-1 block text-sm text-orange-deep underline">
                  Lihat bukti yang diunggah
                </a>
              ) : (
                <p className="mt-1 text-xs text-brown/50">Belum ada bukti.</p>
              )}
              <form action={unggahBukti} className="mt-2 space-y-2">
                <input type="hidden" name="id" value={order.id} />
                <Input name="bukti" type="file" accept="image/jpeg,image/png,image/webp" />
                <Button type="submit" variant="outline" size="sm">
                  Unggah bukti
                </Button>
              </form>
            </div>
          </section>

          <section className="rounded-2xl border border-brown/10 bg-white p-4">
            <h2 className="font-display text-lg font-semibold">Status pesanan</h2>
            <form action={ubahStatusPesanan} className="mt-3 space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <Select name="status" defaultValue={order.status_pesanan} aria-label="Status pesanan">
                <option value="baru">Baru</option>
                <option value="diproses">Diproses</option>
                <option value="dikirim">Dikirim / siap ambil</option>
                <option value="selesai">Selesai</option>
                <option value="batal">Batal</option>
              </Select>
              <Button type="submit" variant="outline" size="sm" className="w-full">
                Ubah status
              </Button>
            </form>

            {!closed ? (
              <form action={batalkanPesanan} className="mt-3 border-t border-brown/10 pt-3">
                <input type="hidden" name="id" value={order.id} />
                <p className="text-xs text-brown/60">
                  Membatalkan pesanan mengembalikan stoknya.
                </p>
                <Button type="submit" variant="outline" size="sm" className="mt-2 w-full text-red-600">
                  Batalkan pesanan
                </Button>
              </form>
            ) : null}
          </section>

          <p className="px-2 text-xs text-brown/50">
            Halaman pembeli:{" "}
            <Link href={`/pesanan/${order.kode}`} className="underline">
              /pesanan/{order.kode}
            </Link>{" "}
            (butuh token).
          </p>
        </aside>
      </div>
    </div>
  );
}
