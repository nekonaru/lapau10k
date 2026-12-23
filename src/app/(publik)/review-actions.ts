"use server";

import { revalidatePath } from "next/cache";
import { submitOpenReview } from "@/lib/data/reviews";
import { verifyTurnstile } from "@/lib/turnstile";

export interface OpenReviewState {
  error?: string;
  ok?: boolean;
  status?: "tampil" | "menunggu";
}

export async function kirimUlasanTerbuka(
  _prev: OpenReviewState,
  formData: FormData,
): Promise<OpenReviewState> {
  const nama = String(formData.get("nama") ?? "").trim();
  const rating = Number(formData.get("rating") ?? 0);
  const komentar = String(formData.get("komentar") ?? "").trim().slice(0, 500);
  const productIdRaw = String(formData.get("product_id") ?? "");

  if (nama.length < 2 || nama.length > 50) {
    return { error: "Nama harus 2 sampai 50 huruf." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Pilih rating 1 sampai 5." };
  }

  const turnstile = await verifyTurnstile(
    formData.get("cf-turnstile-response")?.toString() ?? null,
  );
  if (!turnstile.ok) return { error: turnstile.error };

  const result = await submitOpenReview({
    nama,
    rating,
    komentar,
    productId: productIdRaw || null,
  });
  if (!result.ok) return { error: result.error ?? "Ulasan gagal dikirim." };

  revalidatePath("/admin/ulasan");
  return { ok: true, status: result.status };
}
