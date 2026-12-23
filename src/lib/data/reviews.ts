import { demoProducts, demoReviews } from "@/lib/demo/data";
import { listDemoReviews, saveDemoReview } from "@/lib/demo/store";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { RatingSummary, Review } from "@/lib/types";

function summarize(reviews: Review[]): RatingSummary {
  if (reviews.length === 0) return { rata_rata: 0, jumlah: 0 };
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return {
    rata_rata: Math.round((total / reviews.length) * 100) / 100,
    jumlah: reviews.length,
  };
}

function allDemoReviews(): Review[] {
  return [...listDemoReviews(), ...demoReviews];
}

const reviewColumns =
  "id, product_id, rating, komentar, nama_tampil, created_at";

export async function getProductReviews(
  productId: string,
  limit?: number,
): Promise<Review[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const rows = allDemoReviews().filter((review) => review.product_id === productId);
    return limit ? rows.slice(0, limit) : rows;
  }
  let query = supabase
    .from("public_reviews")
    .select(reviewColumns)
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data } = await query;
  return (data as Review[] | null) ?? [];
}

export async function getStoreReviews(limit?: number): Promise<Review[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const rows = allDemoReviews().filter((review) => review.product_id === null);
    return limit ? rows.slice(0, limit) : rows;
  }
  let query = supabase
    .from("public_reviews")
    .select(reviewColumns)
    .is("product_id", null)
    .order("created_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data } = await query;
  return (data as Review[] | null) ?? [];
}

export async function getProductRatings(): Promise<Map<string, RatingSummary>> {
  const map = new Map<string, RatingSummary>();
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const grouped = new Map<string, Review[]>();
    for (const review of allDemoReviews()) {
      if (!review.product_id) continue;
      grouped.set(review.product_id, [
        ...(grouped.get(review.product_id) ?? []),
        review,
      ]);
    }
    for (const [productId, rows] of grouped) {
      map.set(productId, summarize(rows));
    }
    return map;
  }
  const { data } = await supabase
    .from("product_ratings")
    .select("product_id, rata_rata, jumlah");
  for (const row of data ?? []) {
    map.set(row.product_id as string, {
      rata_rata: Number(row.rata_rata),
      jumlah: Number(row.jumlah),
    });
  }
  return map;
}

export async function getStoreRating(): Promise<RatingSummary> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return summarize(allDemoReviews().filter((review) => review.product_id === null));
  }
  const { data } = await supabase
    .from("store_rating")
    .select("rata_rata, jumlah")
    .maybeSingle();
  if (!data) return { rata_rata: 0, jumlah: 0 };
  return { rata_rata: Number(data.rata_rata), jumlah: Number(data.jumlah) };
}

export async function submitReview(input: {  kode: string;
  token: string;
  productId: string | null;
  rating: number;
  komentar: string;
}): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    saveDemoReview({
      id: crypto.randomUUID(),
      product_id: input.productId,
      rating: input.rating,
      komentar: input.komentar || null,
      nama_tampil: "Demo",
      created_at: new Date().toISOString(),
    });
    return { ok: true };
  }
  const { error } = await supabase.rpc("submit_review", {
    p_kode: input.kode,
    p_token: input.token,
    p_product_id: input.productId,
    p_rating: input.rating,
    p_komentar: input.komentar,
  });
  if (error) {
    console.error("submit_review failed", { code: error.code });
    return {
      ok: false,
      error:
        error.code === "P0001"
          ? error.message
          : "Ulasan gagal dikirim. Coba lagi.",
    };
  }
  return { ok: true };
}

export async function submitOpenReview(input: {
  nama: string;
  rating: number;
  komentar: string;
  productId: string | null;
}): Promise<{ ok: boolean; status?: "tampil" | "menunggu"; error?: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    saveDemoReview({
      id: crypto.randomUUID(),
      product_id: input.productId,
      rating: input.rating,
      komentar: input.komentar || null,
      nama_tampil: input.nama,
      created_at: new Date().toISOString(),
    });
    return { ok: true, status: "tampil" };
  }
  const { data, error } = await supabase.rpc("submit_open_review", {
    p_nama: input.nama,
    p_rating: input.rating,
    p_komentar: input.komentar,
    p_product_id: input.productId,
  });
  if (error) {
    console.error("submit_open_review failed", { code: error.code });
    return {
      ok: false,
      error:
        error.code === "P0001"
          ? error.message
          : "Ulasan gagal dikirim. Coba lagi.",
    };
  }
  const status = (data as { status?: "tampil" | "menunggu" } | null)?.status;
  return { ok: true, status: status ?? "tampil" };
}

export interface ReviewWithTarget extends Review {
  target_nama: string | null;
}

export async function getRecentReviews(limit = 3): Promise<ReviewWithTarget[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return allDemoReviews()
      .slice(0, limit)
      .map((review) => ({
        ...review,
        target_nama: review.product_id
          ? (demoProducts.find((product) => product.id === review.product_id)
              ?.nama ?? null)
          : null,
      }));
  }
  const { data } = await supabase
    .from("public_reviews")
    .select(reviewColumns)
    .order("created_at", { ascending: false })
    .limit(limit);
  const reviews = (data as Review[] | null) ?? [];
  const productIds = [
    ...new Set(
      reviews
        .map((review) => review.product_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const names = new Map<string, string>();
  if (productIds.length > 0) {
    const { data: products } = await supabase
      .from("public_catalog")
      .select("id, nama")
      .in("id", productIds);
    for (const product of products ?? []) {
      names.set(product.id as string, product.nama as string);
    }
  }
  return reviews.map((review) => ({
    ...review,
    target_nama: review.product_id
      ? (names.get(review.product_id) ?? null)
      : null,
  }));
}
