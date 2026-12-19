import Link from "next/link";
import { DemoNotice } from "@/components/demo-notice";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { getCategories, getProducts } from "@/lib/data/catalog";

export const dynamic = "force-dynamic";

export const metadata = { title: "Katalog menu" };

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string }>;
}) {
  const { q, kategori } = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts({ q, kategori }),
    getCategories(),
  ]);

  return (
    <div>
      <DemoNotice />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
          Katalog
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          Menu hari ini
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brown/70">
          Semua menu serba Rp10.000 per porsi. Stok direset setiap hari, jadi
          yang tampil di sini adalah sisa stok hari ini.
        </p>

        <form method="get" className="mt-6 flex max-w-xl gap-2">
          {kategori ? (
            <input type="hidden" name="kategori" value={kategori} />
          ) : null}
          <Input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Cari menu, misalnya mie ayam"
            aria-label="Cari menu"
          />
          <Button type="submit">Cari</Button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={q ? `/katalog?q=${encodeURIComponent(q)}` : "/katalog"}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
              kategori
                ? "border-brown/15 bg-white hover:border-orange hover:text-orange"
                : "border-orange bg-orange text-white"
            }`}
          >
            Semua
          </Link>
          {categories.map((category) => {
            const params = new URLSearchParams();
            params.set("kategori", category.slug);
            if (q) params.set("q", q);
            const active = kategori === category.slug;
            return (
              <Link
                key={category.id}
                href={`/katalog?${params.toString()}`}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  active
                    ? "border-orange bg-orange text-white"
                    : "border-brown/15 bg-white hover:border-orange hover:text-orange"
                }`}
              >
                {category.nama}
              </Link>
            );
          })}
        </div>

        {products.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-brown/20 bg-white/60 p-10 text-center">
            <p className="font-display text-xl font-semibold">
              Menu tidak ditemukan
            </p>
            <p className="mt-1 text-sm text-brown/60">
              Coba kata kunci lain atau lihat semua kategori.
            </p>
            <Link
              href="/katalog"
              className="mt-4 inline-block text-sm font-semibold text-orange hover:underline"
            >
              Reset filter
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-8 text-xs text-brown/50">
              {products.length} produk ditemukan
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
