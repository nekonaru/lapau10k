"use client";

import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/types";

export function AddToCart({
  product,
  available,
}: {
  product: Pick<Product, "id" | "slug" | "nama" | "harga_jual" | "foto_url">;
  available: boolean;
}) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!available) {
    return (
      <Button type="button" size="lg" disabled className="w-full sm:w-auto">
        Stok habis hari ini
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full border border-brown/20 bg-white">
        <button
          type="button"
          aria-label="Kurangi jumlah"
          className="grid h-11 w-11 place-items-center text-lg font-bold text-brown/70 transition-colors hover:text-orange-deep"
          onClick={() => setQty((value) => Math.max(1, value - 1))}
        >
          -
        </button>
        <span className="min-w-8 text-center text-sm font-bold">{qty}</span>
        <button
          type="button"
          aria-label="Tambah jumlah"
          className="grid h-11 w-11 place-items-center text-lg font-bold text-brown/70 transition-colors hover:text-orange-deep"
          onClick={() => setQty((value) => Math.min(20, value + 1))}
        >
          +
        </button>
      </div>
      <Button
        type="button"
        size="lg"
        onClick={() => {
          add(
            {
              id: product.id,
              slug: product.slug,
              nama: product.nama,
              harga: product.harga_jual,
              foto: product.foto_url,
            },
            qty,
          );
          setAdded(true);
          setQty(1);
        }}
      >
        {added ? "Ditambahkan, tambah lagi?" : "Tambah ke keranjang"}
      </Button>
    </div>
  );
}
