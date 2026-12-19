import { demoCategories, demoProducts } from "@/lib/demo/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CatalogEntry } from "@/lib/similarity";
import type { Category, Product } from "@/lib/types";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return demoCategories;
  const { data } = await supabase
    .from("categories")
    .select("id, nama, slug, urutan")
    .order("urutan");
  return (data as Category[] | null) ?? [];
}

export async function getProducts(options?: {
  kategori?: string;
  q?: string;
}): Promise<Product[]> {
  const supabase = await createSupabaseServerClient();
  let products: Product[];
  if (!supabase) {
    products = demoProducts;
  } else {
    const { data } = await supabase
      .from("products")
      .select("*, categories(id, nama, slug), partners(id, nama)")
      .neq("status", "arsip")
      .order("nama");
    products = (data as Product[] | null) ?? [];
  }

  const kategori = options?.kategori;
  const q = options?.q?.toLowerCase().trim();
  if (kategori) {
    products = products.filter((entry) => entry.categories?.slug === kategori);
  }
  if (q) {
    products = products.filter(
      (entry) =>
        entry.nama.toLowerCase().includes(q) ||
        entry.jenis_produk.toLowerCase().includes(q),
    );
  }
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((entry) => entry.slug === slug) ?? null;
}

export async function getCatalogForValidation(): Promise<CatalogEntry[]> {
  const products = await getProducts();
  return products.map((entry) => ({
    id: entry.id,
    nama: entry.nama,
    jenis_produk: entry.jenis_produk,
    category_id: entry.category_id,
  }));
}
