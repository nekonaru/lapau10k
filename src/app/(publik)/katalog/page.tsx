import { CatalogBrowser } from "@/components/catalog-browser";
import { DemoNotice } from "@/components/demo-notice";
import { getCategories, getProducts } from "@/lib/data/catalog";

export const metadata = { title: "Katalog menu" };

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori } = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <div>
      <DemoNotice />
      <div className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-deep">
          Katalog
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
          Menu hari ini
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brown/70">
          Semua menu serba Rp10.000 per porsi. Stok direset setiap hari, jadi
          yang tampil di sini adalah sisa stok hari ini.
        </p>

        <CatalogBrowser
          products={products}
          categories={categories}
          initialKategori={kategori}
        />
      </div>
    </div>
  );
}
