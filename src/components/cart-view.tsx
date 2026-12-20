"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";

export function CartView() {
  const { items, ready, subtotal, setQty, remove, clear } = useCart();

  if (!ready) {
    return <p className="text-sm text-brown/60">Memuat keranjang...</p>;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-brown/20 bg-white/60 p-10 text-center">
        <p className="font-display text-xl font-semibold">
          Keranjang masih kosong
        </p>
        <p className="mt-1 text-sm text-brown/60">
          Pilih menu favoritmu di katalog.
        </p>
        <ButtonLink href="/katalog" className="mt-5">
          Lihat katalog
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <ul className="divide-y divide-brown/10 rounded-3xl border border-brown/10 bg-white">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4 p-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream-deep">
              {item.foto ? (
                <Image
                  src={item.foto}
                  alt={item.nama}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <span className="grid h-full place-items-center font-display text-sm text-brown/30">
                  10K
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/produk/${item.slug}`}
                    className="font-display text-base font-semibold hover:text-orange-deep"
                  >
                    {item.nama}
                  </Link>
                  <p className="text-sm text-brown/60">
                    {formatRupiah(item.harga)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Hapus
                </button>
              </div>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex items-center rounded-full border border-brown/20">
                  <button
                    type="button"
                    aria-label="Kurangi"
                    className="grid h-10 w-10 place-items-center font-bold text-brown/70 transition-colors hover:text-orange-deep"
                    onClick={() => setQty(item.id, item.qty - 1)}
                  >
                    -
                  </button>
                  <span className="min-w-7 text-center text-sm font-bold">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Tambah"
                    className="grid h-10 w-10 place-items-center font-bold text-brown/70 transition-colors hover:text-orange-deep"
                    onClick={() => setQty(item.id, item.qty + 1)}
                  >
                    +
                  </button>
                </div>
                <span className="text-sm font-bold">
                  {formatRupiah(item.harga * item.qty)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-3xl border border-brown/10 bg-white p-5">
        <h2 className="font-display text-lg font-semibold">Ringkasan</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-brown/60">Subtotal</dt>
            <dd className="font-semibold">{formatRupiah(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-brown/60">Ongkir</dt>
            <dd className="text-brown/60">Dihitung di checkout</dd>
          </div>
        </dl>
        <ButtonLink href="/checkout" size="lg" className="mt-5 w-full">
          Lanjut ke checkout
        </ButtonLink>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-2 w-full"
          onClick={clear}
        >
          Kosongkan keranjang
        </Button>
        <p className="mt-4 text-xs text-brown/50">
          Minimal pemesanan dan tarif ongkir diatur per zona di halaman
          checkout.
        </p>
      </aside>
    </div>
  );
}
