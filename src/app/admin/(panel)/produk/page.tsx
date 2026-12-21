import Image from "next/image";
import Link from "next/link";
import { arsipkanProduk } from "@/app/admin/(panel)/produk/actions";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { requireAdminContext } from "@/lib/auth";
import { formatRating, formatRupiah } from "@/lib/format";
import { isProductAvailable, type Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Produk" };

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string; status?: string }>;
}) {
  const { q, kategori, status } = await searchParams;
  const { supabase } = await requireAdminContext();

  const [{ data: categoriesData }, { data: productsData }, { data: ratingsData }] =
    await Promise.all([
      supabase.from("categories").select("id, nama, slug, urutan").order("urutan"),
      supabase
        .from("products")
        .select("*, categories(id, nama, slug), partners(id, nama)")
        .order("created_at", { ascending: false }),
      supabase.from("product_ratings").select("product_id, rata_rata, jumlah"),
    ]);
  const categories = categoriesData ?? [];
  const allProducts = (productsData ?? []) as Product[];
  const ratingMap = new Map(
    (ratingsData ?? []).map((row) => [
      row.product_id as string,
      { rata: Number(row.rata_rata), jumlah: Number(row.jumlah) },
    ]),
  );

  const products = allProducts.filter((product) => {
    if (q && !product.nama.toLowerCase().includes(q.toLowerCase())) return false;
    if (kategori && product.category_id !== kategori) return false;
    if (status && product.status !== status) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Produk</h1>
          <p className="text-sm text-brown/60">
            {allProducts.length} produk, {allProducts.filter(isProductAvailable).length}{" "}
            tersedia hari ini.
          </p>
        </div>
        <ButtonLink href="/admin/produk/baru">Tambah produk</ButtonLink>
      </div>

      <form method="get" className="flex flex-wrap gap-2 rounded-2xl border border-brown/10 bg-white p-3">
        <Input name="q" defaultValue={q ?? ""} placeholder="Cari nama produk" className="max-w-56" />
        <Select name="kategori" defaultValue={kategori ?? ""} className="max-w-48">
          <option value="">Semua kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.nama}
            </option>
          ))}
        </Select>
        <Select name="status" defaultValue={status ?? ""} className="max-w-40">
          <option value="">Semua status</option>
          <option value="aktif">Aktif</option>
          <option value="habis">Habis</option>
          <option value="arsip">Arsip</option>
        </Select>
        <Button type="submit" variant="outline">
          Filter
        </Button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-brown/10 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-brown/50">
            <tr>
              <th className="px-4 py-2">Produk</th>
              <th className="px-4 py-2">Kategori</th>
              <th className="px-4 py-2">Mitra</th>
              <th className="px-4 py-2">Harga mitra</th>
              <th className="px-4 py-2">Stok</th>
              <th className="px-4 py-2">Rating</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brown/10">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-cream/60">
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-cream-deep">
                      {product.foto_url ? (
                        <Image src={product.foto_url} alt="" fill sizes="40px" className="object-cover" />
                      ) : null}
                    </div>
                    <div>
                      <p className="font-semibold">{product.nama}</p>
                      <p className="text-xs text-brown/50">{product.jenis_produk}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-2">{product.categories?.nama ?? "-"}</td>
                <td className="px-4 py-2">{product.partners?.nama ?? "-"}</td>
                <td className="px-4 py-2">{formatRupiah(Number(product.harga_mitra))}</td>
                <td className="px-4 py-2">
                  {product.stok_harian}/{product.stok_default}
                </td>
                <td className="px-4 py-2 text-xs">
                  {ratingMap.has(product.id)
                    ? `★ ${formatRating(ratingMap.get(product.id)!.rata)} (${ratingMap.get(product.id)!.jumlah})`
                    : "-"}
                </td>
                <td className="px-4 py-2">
                  <div className="flex flex-wrap gap-1">
                    <Badge tone={product.status === "aktif" ? "leaf" : product.status === "habis" ? "orange" : "neutral"}>
                      {product.status}
                    </Badge>
                    {product.tersedia_hari_ini ? <Badge tone="brown">hari ini</Badge> : null}
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/produk/${product.id}`} className="text-sm font-semibold text-orange-deep hover:underline">
                      Edit
                    </Link>
                    {product.status !== "arsip" ? (
                      <form action={arsipkanProduk}>
                        <input type="hidden" name="id" value={product.id} />
                        <button type="submit" className="text-sm font-semibold text-brown/50 hover:text-red-600">
                          Arsipkan
                        </button>
                      </form>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-brown/50">
                  Tidak ada produk.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
