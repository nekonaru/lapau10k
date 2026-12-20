import { demoCategories, demoProducts } from "@/lib/demo/data";
import { getProductRatings } from "@/lib/data/reviews";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { CatalogEntry } from "@/lib/similarity";
import type { Category, Product, ProductStatus } from "@/lib/types";

interface CatalogRow {
  id: string;
  category_id: string | null;
  nama: string;
  slug: string;
  jenis_produk: string;
  deskripsi: string | null;
  harga_jual: number;
  stok_harian: number;
  tersedia_hari_ini: boolean;
  foto_url: string | null;
  status: ProductStatus;
  created_at: string;
  category_nama: string | null;
  category_slug: string | null;
  partner_nama: string | null;
}

// The public_catalog view never exposes partner cost (harga_mitra).
function mapCatalogRow(row: CatalogRow): Product {
  return {
    id: row.id,
    partner_id: null,
    category_id: row.category_id,
    nama: row.nama,
    slug: row.slug,
    jenis_produk: row.jenis_produk,
    deskripsi: row.deskripsi,
    harga_mitra: 0,
    harga_jual: Number(row.harga_jual),
    stok_default: 0,
    stok_harian: row.stok_harian,
    tersedia_hari_ini: row.tersedia_hari_ini,
    foto_url: row.foto_url,
    status: row.status,
    created_at: row.created_at,
    categories:
      row.category_id && row.category_nama
        ? {
            id: row.category_id,
            nama: row.category_nama,
            slug: row.category_slug ?? "",
          }
        : null,
    partners: row.partner_nama ? { id: "", nama: row.partner_nama } : null,
  };
}

export async function getCategories(): Promise<Category[]> {
  const supabase = createSupabasePublicClient();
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
  const supabase = createSupabasePublicClient();
  let products: Product[];
  if (!supabase) {
    products = demoProducts;
  } else {
    const { data } = await supabase
      .from("public_catalog")
      .select("*")
      .order("nama");
    products = ((data ?? []) as CatalogRow[]).map(mapCatalogRow);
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
  const ratings = await getProductRatings();
  return products.map((entry) => ({
    ...entry,
    rating_rata: ratings.get(entry.id)?.rata_rata ?? null,
    rating_jumlah: ratings.get(entry.id)?.jumlah ?? 0,
  }));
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
