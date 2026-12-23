import Link from "next/link";
import { ReviewForm } from "@/components/review-form";
import { OrderBadge, PaymentBadge } from "@/components/order-status-badge";
import { ButtonLink } from "@/components/ui/button";
import { formatDateTime, formatRupiah, safeHttpUrl } from "@/lib/format";
import type { OrderStatusView as OrderStatusViewData } from "@/lib/types";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";
import { siteUrl } from "@/lib/env";

const steps = [
  { key: "baru", label: "Pesanan masuk" },
  { key: "diproses", label: "Diproses" },
  { key: "dikirim", label: "Dikirim / siap ambil" },
  { key: "selesai", label: "Selesai" },
] as const;

export function OrderStatusView({
  view,
  token,
}: {
  view: OrderStatusViewData;
  token: string;
}) {
  const { order, items, ulasan = [], shift_wa } = view;
  const reviewedProductIds = new Set(
    ulasan
      .map((entry) => entry.product_id)
      .filter((entry): entry is string => Boolean(entry)),
  );
  const storeReviewed = ulasan.some((entry) => entry.product_id === null);
  const canReview =
    order.status_pembayaran === "dibayar" && order.status_pesanan !== "batal";
  const currentIndex = steps.findIndex((step) => step.key === order.status_pesanan);
  const statusUrl = `${siteUrl}/pesanan/${order.kode}?token=${token}`;
  const wa = waLink(
    shift_wa,
    buildOrderMessage(order, items, statusUrl),
  );
  const mapUrl = safeHttpUrl(order.link_peta);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="rounded-3xl border border-brown/10 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-brown/50">
                Kode pesanan
              </p>
              <p className="font-display text-2xl font-bold">{order.kode}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <PaymentBadge status={order.status_pembayaran} />
              <OrderBadge status={order.status_pesanan} />
            </div>
          </div>
          <p className="mt-3 text-xs text-brown/60">
            Dibuat {formatDateTime(order.created_at)}
            {order.status_pembayaran === "menunggu"
              ? `, bayar sebelum ${formatDateTime(order.expires_at)}`
              : order.paid_at
                ? `, dibayar ${formatDateTime(order.paid_at)}`
                : ""}
          </p>

          {order.status_pembayaran === "menunggu" ? (
            <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs text-brown/60">
              Form ulasan terbuka setelah admin mengonfirmasi pembayaran.
            </p>
          ) : null}

          {order.status_pesanan === "batal" ? (
            <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              Pesanan ini dibatalkan. Hubungi admin kalau kamu sudah transfer.
            </p>
          ) : (
            <ol className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {steps.map((step, index) => {
                const done = currentIndex > index;
                const current = currentIndex === index;
                return (
                  <li key={step.key} aria-current={current ? "step" : undefined}>
                    <div className="flex items-center">
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold ${
                          done
                            ? "border-leaf-deep bg-leaf-deep text-white"
                            : current
                              ? "border-orange-deep bg-orange/10 text-orange-deep"
                              : "border-brown/15 bg-white text-brown/40"
                        }`}
                      >
                        {done ? "✓" : index + 1}
                      </span>
                      {index < steps.length - 1 ? (
                        <span
                          aria-hidden
                          className={`h-0.5 flex-1 ${
                            done ? "bg-leaf-deep" : "bg-brown/10"
                          }`}
                        />
                      ) : null}
                    </div>
                    <p
                      className={`mt-2 text-xs font-semibold ${
                        done
                          ? "text-leaf-deep"
                          : current
                            ? "text-orange-deep"
                            : "text-brown/40"
                      }`}
                    >
                      {step.label}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="rounded-3xl border border-brown/10 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Rincian pesanan</h2>
          <ul className="mt-3 divide-y divide-brown/10">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2 text-sm">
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
        </section>

        {canReview ? (
          <section className="rounded-3xl border border-brown/10 bg-white p-5">
            <h2 className="font-display text-lg font-semibold">Beri ulasan</h2>
            <p className="mt-1 text-xs text-brown/60">
              Ulasan langsung tampil di halaman produk dan toko.
            </p>
            <div className="mt-3 space-y-2">
              {items
                .filter(
                  (item) =>
                    item.product_id && !reviewedProductIds.has(item.product_id),
                )
                .map((item) => (
                  <details
                    key={item.id}
                    className="rounded-2xl border border-brown/10 px-3 py-2"
                  >
                    <summary className="text-sm font-semibold">
                      {item.nama_snapshot}
                    </summary>
                    <div className="pt-3">
                      <ReviewForm
                        kode={order.kode}
                        token={token}
                        productId={item.product_id}
                        targetLabel={item.nama_snapshot}
                      />
                    </div>
                  </details>
                ))}
              {!storeReviewed ? (
                <details className="rounded-2xl border border-brown/10 px-3 py-2">
                  <summary className="text-sm font-semibold">
                    Nilai Lapau 10.000
                  </summary>
                  <div className="pt-3">
                    <ReviewForm
                      kode={order.kode}
                      token={token}
                      productId={null}
                      targetLabel="Lapau 10.000"
                    />
                  </div>
                </details>
              ) : null}
              {storeReviewed &&
              items.every(
                (item) =>
                  !item.product_id || reviewedProductIds.has(item.product_id),
              ) ? (
                <p className="text-sm text-brown/50">
                  Semua sudah diulas. Terima kasih.
                </p>
              ) : null}
            </div>
          </section>
        ) : null}

        <section className="rounded-3xl border border-brown/10 bg-white p-5 text-sm">
          <h2 className="font-display text-lg font-semibold">Pengantaran</h2>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-brown/50">Nama</dt>
              <dd className="font-semibold">{order.nama_pembeli}</dd>
            </div>
            <div>
              <dt className="text-brown/50">Nomor HP</dt>
              <dd className="font-semibold">{order.no_hp}</dd>
            </div>
            <div>
              <dt className="text-brown/50">Metode</dt>
              <dd className="font-semibold">
                {order.metode_antar === "ambil" ? "Ambil di tempat" : `Antar ${order.jam_antar ?? ""}`}
              </dd>
            </div>
            <div>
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
                  <a href={mapUrl} className="text-orange-deep underline" target="_blank" rel="noreferrer">
                    Buka di peta
                  </a>
                </dd>
              </div>
            ) : null}
            {order.catatan ? (
              <div className="sm:col-span-2">
                <dt className="text-brown/50">Catatan</dt>
                <dd>{order.catatan}</dd>
              </div>
            ) : null}
          </dl>
        </section>
      </div>

      <aside className="h-fit space-y-4 lg:sticky lg:top-24">
        <div className="rounded-3xl border border-brown/10 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">Butuh bantuan?</h2>
          <p className="mt-2 text-sm text-brown/70">
            Tanyakan pesananmu ke admin yang sedang bertugas lewat WhatsApp.
          </p>
          {wa ? (
            <a
              href={wa}
              className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-leaf px-5 py-2.5 text-sm font-semibold text-white hover:bg-leaf/90"
            >
              Hubungi admin via WhatsApp
            </a>
          ) : (
            <p className="mt-4 rounded-xl bg-cream px-3 py-2 text-xs text-brown/60">
              Nomor WhatsApp admin belum diatur.
            </p>
          )}
          <ButtonLink href="/katalog" variant="outline" size="sm" className="mt-3 w-full">
            Pesan lagi
          </ButtonLink>
        </div>
        <p className="px-2 text-xs text-brown/50">
          Simpan halaman ini atau link status di pesan WhatsApp untuk mengecek
          pesanan nanti. <Link href="/privasi" className="underline">Kebijakan privasi</Link>.
        </p>
      </aside>
    </div>
  );
}
