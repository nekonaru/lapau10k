import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearCart } from "@/components/clear-cart";
import { CopyButton } from "@/components/copy-button";
import { PaymentBadge } from "@/components/order-status-badge";
import { ButtonLink } from "@/components/ui/button";
import { getOrderStatus } from "@/lib/data/orders";
import { getSettings } from "@/lib/data/settings";
import { siteUrl } from "@/lib/env";
import { formatDateTime, formatRupiah, safeHttpUrl } from "@/lib/format";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata = { title: "Pesanan dibuat" };

export default async function CheckoutSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ kode: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { kode } = await params;
  const { token } = await searchParams;
  if (!token) notFound();

  const [view, settings] = await Promise.all([
    getOrderStatus(kode, token),
    getSettings(),
  ]);
  if (!view) notFound();

  const { order, items, shift_wa } = view;
  const statusUrl = `${siteUrl}/pesanan/${order.kode}?token=${token}`;
  const wa = waLink(shift_wa || settings.no_wa_utama, buildOrderMessage(order, items, statusUrl));
  const hasBank = Boolean(settings.bank_nama && settings.bank_no_rekening);
  const expired = order.status_pembayaran === "kedaluwarsa";
  const mapUrl = safeHttpUrl(order.link_peta);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <ClearCart />
      <div className="rounded-[2rem] border border-leaf/20 bg-leaf-soft/60 px-6 py-8 text-center">
        <span className="animate-pop mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf-deep text-2xl font-bold text-white">
          ✓
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold">Pesanan dibuat</h1>
        <p className="mt-1 text-sm text-brown/70">
          Kode <strong>{order.kode}</strong> tersimpan. Selesaikan pembayaran
          lalu kirim bukti ke WhatsApp.
        </p>
        <div className="mt-3 flex justify-center">
          <CopyButton text={order.kode} label="Salin kode pesanan" />
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-brown/10 bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Rincian</h2>
              <PaymentBadge status={order.status_pembayaran} />
            </div>
            <ul className="mt-3 divide-y divide-brown/10">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-2 text-sm">
                  <span>
                    {item.nama_snapshot}{" "}
                    <span className="text-brown/50">x{item.qty}</span>
                  </span>
                  <span className="font-semibold">
                    {formatRupiah(item.harga_snapshot * item.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-brown/10 pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-brown/60">Subtotal</dt>
                <dd>{formatRupiah(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brown/60">Ongkir</dt>
                <dd>{order.ongkir === 0 ? "Gratis / ambil" : formatRupiah(order.ongkir)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-brown/60">Kode unik</dt>
                <dd>{order.kode_unik}</dd>
              </div>
              <div className="flex justify-between text-base font-bold">
                <dt>Total transfer</dt>
                <dd className="text-orange-deep">{formatRupiah(order.total)}</dd>
              </div>
            </dl>
            <div className="mt-3 flex justify-end">
              <CopyButton text={String(order.total)} label="Salin total" />
            </div>
            <p className="mt-3 text-xs text-brown/60">
              Transfer tepat sampai 3 digit terakhir (kode unik) supaya admin
              mudah mencocokkan mutasi.
            </p>
          </section>

          <section className="rounded-3xl border border-brown/10 bg-white p-5 text-sm">
            <h2 className="font-display text-lg font-semibold">Pengantaran</h2>
            <p className="mt-2 text-brown/70">
              {order.nama_pembeli}, {order.no_hp}
            </p>
            <p className="text-brown/70">
              {order.metode_antar === "ambil"
                ? "Ambil di tempat"
                : `Antar ${order.jam_antar ?? ""} ke ${order.alamat}${
                    order.patokan ? ` (${order.patokan})` : ""
                  }`}
            </p>
            {mapUrl ? (
              <a href={mapUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-orange-deep underline">
                Lihat titik lokasi
              </a>
            ) : null}
          </section>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-orange/30 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-brown/50">
              Total transfer
            </p>
            <p className="font-display text-3xl font-bold text-orange-deep">
              {formatRupiah(order.total)}
            </p>
            <p className="mt-1 text-xs text-brown/60">
              {expired
                ? "Pesanan ini sudah kedaluwarsa."
                : `Bayar sebelum ${formatDateTime(order.expires_at)}`}
            </p>

            <div className="mt-4 rounded-2xl bg-cream p-4 text-sm">
              {hasBank ? (
                <>
                  <p className="text-xs text-brown/50">Transfer ke</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">
                      {settings.bank_nama} {settings.bank_no_rekening}
                    </p>
                    <CopyButton text={settings.bank_no_rekening} label="Salin" />
                  </div>
                  <p className="text-xs text-brown/60">
                    a.n. {settings.rekening_atas_nama || "-"}
                  </p>
                </>
              ) : (
                <p className="text-xs text-brown/70">
                  Admin belum mengatur rekening. Hubungi WhatsApp untuk cara
                  bayar.
                </p>
              )}
              {settings.qris_url ? (
                <div className="mt-3">
                  <p className="text-xs text-brown/50">atau QRIS</p>
                  <div className="relative mt-1 h-40 w-40 overflow-hidden rounded-xl bg-white">
                    <Image
                      src={settings.qris_url}
                      alt="QRIS Lapau 10.000"
                      fill
                      sizes="160px"
                      className="object-contain"
                    />
                  </div>
                </div>
              ) : null}
              <ol className="mt-4 space-y-1.5 border-t border-brown/10 pt-3 text-xs text-brown/70">
                <li>
                  <strong className="text-brown">1.</strong> Transfer sesuai
                  total, termasuk 3 digit kode unik.
                </li>
                <li>
                  <strong className="text-brown">2.</strong> Kirim bukti
                  transfer lewat WhatsApp.
                </li>
                <li>
                  <strong className="text-brown">3.</strong> Admin menandai
                  lunas, pesanan diproses.
                </li>
              </ol>
            </div>

            {wa && !expired ? (
              <a
                href={wa}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-leaf-deep px-5 py-3 text-sm font-semibold text-white hover:bg-leaf"
              >
                Lanjut ke WhatsApp
              </a>
            ) : (
              <p className="mt-4 rounded-xl bg-cream px-3 py-2 text-xs text-brown/60">
                {expired
                  ? "Pesanan kedaluwarsa, silakan buat pesanan baru."
                  : "Nomor WhatsApp admin belum diatur."}
              </p>
            )}
            <p className="mt-2 text-center text-[11px] text-brown/50">
              Kirim bukti transfer di chat yang sama.
            </p>
          </div>

          <div className="rounded-3xl border border-brown/10 bg-white p-5 text-sm">
            <p className="font-semibold">Lacak pesanan</p>
            <p className="mt-1 text-xs text-brown/60">
              Halaman status memakai kode dan token rahasia dari link ini.
            </p>
            <Link
              href={`/pesanan/${order.kode}?token=${token}`}
              className="mt-2 inline-block text-sm font-semibold text-orange-deep hover:underline"
            >
              Buka status pesanan
            </Link>
            <p className="mt-3 border-t border-brown/10 pt-3 text-xs text-brown/60">
              Setelah pembayaran dikonfirmasi admin, kamu bisa memberi ulasan
              produk dan toko di halaman yang sama.
            </p>
          </div>

          <ButtonLink href="/katalog" variant="outline" size="sm" className="w-full">
            Kembali ke katalog
          </ButtonLink>
        </aside>
      </div>
    </div>
  );
}
