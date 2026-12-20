"use server";

import { revalidatePath } from "next/cache";
import { submitReview } from "@/lib/data/reviews";

export interface ReviewState {
  error?: string;
  ok?: boolean;
}

export async function kirimUlasan(
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const kode = String(formData.get("kode") ?? "");
  const token = String(formData.get("token") ?? "");
  const productIdRaw = String(formData.get("product_id") ?? "");
  const rating = Number(formData.get("rating") ?? 0);
  const komentar = String(formData.get("komentar") ?? "").trim().slice(0, 500);

  if (!kode || !token) return { error: "Pesanan tidak dikenali." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Pilih rating 1 sampai 5." };
  }

  const result = await submitReview({
    kode,
    token,
    productId: productIdRaw || null,
    rating,
    komentar,
  });
  if (!result.ok) return { error: result.error ?? "Ulasan gagal dikirim." };

  revalidatePath("/", "layout");
  return { ok: true };
}
