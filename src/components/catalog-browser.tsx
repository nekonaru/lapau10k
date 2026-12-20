"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import type { Category, Product } from "@/lib/types";

export function CatalogBrowser({
  products,
  categories,
  initialKategori,
}: {
  products: Product[];
  categories: Category[];
  initialKategori?: string;
}) {
  const [query, setQuery] = useState("");
  const [kategori, setKategori] = useState<string | null>(
    initialKategori ?? null,
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return products.filter((product) => {
      if (kategori && product.categories?.slug !== kategori) return false;
      if (!q) return true;
      return (
        product.nama.toLowerCase().includes(q) ||
        product.jenis_produk.toLowerCase().includes(q)
      );
    });
  }, [products, query, kategori]);

  const hasFilter = Boolean(query) || Boolean(kategori);
  function reset() {
    setQuery("");
    setKategori(null);
  }

  return (
    <>
      <div className="mt-6 flex max-w-xl gap-2">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari menu, misalnya mie ayam"
          aria-label="Cari menu"
          type="search"
        />
        {hasFilter ? (
          <Button type="button" variant="outline" onClick={reset}>
            Reset
          </Button>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setKategori(null)}
          aria-pressed={kategori === null}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
            kategori === null
              ? "border-orange-deep bg-orange-deep text-white"
              : "border-brown/15 bg-white hover:border-orange-deep hover:text-orange-deep"
          }`}
        >
          Semua
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setKategori(category.slug)}
            aria-pressed={kategori === category.slug}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              kategori === category.slug
                ? "border-orange-deep bg-orange-deep text-white"
                : "border-brown/15 bg-white hover:border-orange-deep hover:text-orange-deep"
            }`}
          >
            {category.nama}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="mt-5 text-xs text-brown/50">
        {filtered.length} produk
        {query ? ` untuk "${query}"` : ""}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-3 rounded-3xl border border-dashed border-brown/20 bg-white/60 p-10 text-center">
          <p className="font-display text-xl font-semibold">
            Menu tidak ditemukan
          </p>
          <p className="mt-1 text-sm text-brown/60">
            Coba kata kunci lain atau lihat semua kategori.
          </p>
          <Button type="button" variant="outline" className="mt-4" onClick={reset}>
            Reset filter
          </Button>
        </div>
      ) : (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index === 0} />
          ))}
        </div>
      )}
    </>
  );
}
