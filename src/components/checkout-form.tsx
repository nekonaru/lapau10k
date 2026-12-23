"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { buatPesanan, type CheckoutState } from "@/app/(publik)/checkout/actions";
import { useCart } from "@/components/cart-provider";
import { Turnstile } from "@/components/turnstile";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { formatRupiah } from "@/lib/format";
import type { ShippingZone } from "@/lib/types";

const initialState: CheckoutState = {};

export function CheckoutForm({
  zones,
  minimalPorsi,
  gratisOngkirMin,
  gelombang,
  tokoBuka,
}: {
  zones: ShippingZone[];
  minimalPorsi: number;
  gratisOngkirMin: number;
  gelombang: string[];
  tokoBuka: boolean;
}) {
  const { items, ready, subtotal } = useCart();
  const [state, formAction, pending] = useActionState(buatPesanan, initialState);
  const [metode, setMetode] = useState<"antar" | "ambil">("antar");
  const [zonaId, setZonaId] = useState(zones[0]?.id ?? "");
  const porsi = items.reduce((sum, item) => sum + item.qty, 0);
  const zona = zones.find((entry) => entry.id === zonaId);
  const ongkir =
    metode === "ambil" || porsi >= gratisOngkirMin ? 0 : (zona?.tarif ?? 0);

  if (!ready) return <p className="text-sm text-brown/60">Memuat...</p>;

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-brown/20 bg-white/60 p-10 text-center">
        <p className="font-display text-xl font-semibold">Keranjang kosong</p>
        <p className="mt-1 text-sm text-brown/60">
          Pilih menu dulu sebelum checkout.
        </p>
        <ButtonLink href="/katalog" className="mt-5">
          Lihat katalog
        </ButtonLink>
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <input
        type="hidden"
        name="items"
        value={JSON.stringify(
          items.map((item) => ({ product_id: item.id, qty: item.qty })),
        )}
      />

      <div className="space-y-6">
        {!tokoBuka ? (
          <p className="rounded-2xl border border-orange/30 bg-orange/10 px-4 py-3 text-sm">
            Toko sedang tutup. Pesanan masuk sebagai pre-order untuk jam buka
            berikutnya.
          </p>
        ) : null}

        <section className="rounded-3xl border border-brown/10 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">1. Data pemesan</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Nama lengkap" htmlFor="nama" required>
              <Input id="nama" name="nama" required minLength={2} placeholder="Nama pembeli" />
            </Field>
            <Field label="Nomor HP / WhatsApp" htmlFor="no_hp" required>
              <Input
                id="no_hp"
                name="no_hp"
                required
                inputMode="tel"
                placeholder="0812xxxxxxx"
              />
            </Field>
          </div>
        </section>

        <section className="rounded-3xl border border-brown/10 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">2. Pengantaran</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(
              [
                ["antar", "Antar (GoSend)", "Dikirim per gelombang ke alamatmu."],
                ["ambil", "Ambil di tempat", "Tanpa ongkir, ambil di Lapau 10.000."],
              ] as const
            ).map(([value, label, hint]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm transition ${
                  metode === value
                    ? "border-orange-deep bg-orange/5"
                    : "border-brown/15 hover:border-brown/30"
                }`}
              >
                <input
                  type="radio"
                  name="metode_antar"
                  value={value}
                  checked={metode === value}
                  onChange={() => setMetode(value)}
                  className="mt-0.5 h-4 w-4 accent-orange-deep"
                />
                <span>
                  <span className="font-semibold">{label}</span>
                  <span className="mt-1 block text-xs text-brown/60">{hint}</span>
                </span>
              </label>
            ))}
          </div>

          {metode === "antar" ? (
            <div className="mt-4 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Zona pengiriman" htmlFor="zona_id" required>
                  <Select
                    id="zona_id"
                    name="zona_id"
                    value={zonaId}
                    onChange={(event) => setZonaId(event.target.value)}
                  >
                    {zones.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.nama_zona} - {formatRupiah(zone.tarif)}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Jam antar (gelombang)" htmlFor="jam_antar">
                  <Select id="jam_antar" name="jam_antar">
                    {gelombang.map((jam) => (
                      <option key={jam} value={jam}>
                        {jam}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label="Alamat lengkap" htmlFor="alamat" required>
                <Textarea
                  id="alamat"
                  name="alamat"
                  required
                  placeholder="Jalan, nomor rumah, kelurahan, kecamatan"
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Patokan" htmlFor="patokan" hint="Contoh: depan masjid.">
                  <Input id="patokan" name="patokan" placeholder="Patokan lokasi" />
                </Field>
                <Field
                  label="Link titik lokasi (opsional)"
                  htmlFor="link_peta"
                  hint="Buka Google Maps, salin link lokasi."
                >
                  <Input id="link_peta" name="link_peta" placeholder="https://maps.app..." />
                </Field>
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-sm text-brown/70">
              Ambil pesananmu di Lapau 10.000 setelah admin mengonfirmasi
              kesiapan.
            </p>
          )}

          <div className="mt-4">
            <Field label="Catatan untuk admin (opsional)" htmlFor="catatan">
              <Textarea
                id="catatan"
                name="catatan"
                placeholder="Contoh: sambal dipisah, tanpa bawang."
                className="min-h-20"
              />
            </Field>
          </div>
        </section>

        <Turnstile />

        {state.error ? (
          <p
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {state.error}
          </p>
        ) : null}
      </div>

      <aside className="h-fit rounded-3xl border border-brown/10 bg-white p-5 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-semibold">Ringkasan pesanan</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span className="text-brown/70">
                {item.nama} x{item.qty}
              </span>
              <span className="font-semibold">
                {formatRupiah(item.harga * item.qty)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-brown/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-brown/60">Subtotal</dt>
            <dd className="font-semibold">{formatRupiah(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-brown/60">Ongkir</dt>
            <dd className="font-semibold">
              {metode === "ambil"
                ? "Ambil di tempat"
                : ongkir === 0
                  ? "Gratis"
                  : formatRupiah(ongkir)}
            </dd>
          </div>
          <div className="flex justify-between text-xs text-brown/50">
            <dt>Kode unik transfer</dt>
            <dd>3 digit, ditambahkan saat pesanan dibuat</dd>
          </div>
          {metode === "antar" && porsi < gratisOngkirMin ? (
            <p className="rounded-lg bg-leaf-soft/60 px-2 py-1 text-xs text-leaf-deep">
              Tambah {gratisOngkirMin - porsi} porsi lagi untuk gratis ongkir.
            </p>
          ) : metode === "antar" && porsi >= gratisOngkirMin ? (
            <p className="rounded-lg bg-leaf-soft/60 px-2 py-1 text-xs text-leaf-deep">
              Gratis ongkir aktif.
            </p>
          ) : null}
          <div className="flex justify-between border-t border-brown/10 pt-3 text-base">
            <dt className="font-semibold">Perkiraan total</dt>
            <dd className="font-display text-lg font-bold text-orange-deep">
              {formatRupiah(subtotal + ongkir)}
            </dd>
          </div>
        </dl>
        {metode === "antar" && porsi < minimalPorsi ? (
          <p className="mt-3 rounded-xl bg-orange/10 px-3 py-2 text-xs text-brown/80">
            Minimal {minimalPorsi} porsi untuk pengiriman, sekarang {porsi}{" "}
            porsi.
          </p>
        ) : null}
        <Button
          type="submit"
          size="lg"
          className="mt-5 w-full"
          disabled={pending || (metode === "antar" && porsi < minimalPorsi)}
        >
          {pending ? "Memproses..." : "Buat pesanan"}
        </Button>
        <p className="mt-3 text-xs text-brown/50">
          Pesanan disimpan dulu, lalu kamu diarahkan ke halaman pembayaran dan
          WhatsApp. <Link href="/privasi" className="underline">Kebijakan privasi</Link>.
        </p>
      </aside>
    </form>
  );
}
