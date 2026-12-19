import { addDemoSubmission } from "@/lib/demo/store";
import { getCatalogForValidation } from "@/lib/data/catalog";
import {
  validateAgainstCatalog,
  type SimilarityOutcome,
} from "@/lib/similarity";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PartnerSubmission } from "@/lib/types";

export async function validateSubmission(input: {
  nama: string;
  jenis: string;
  categoryId: string | null;
}): Promise<SimilarityOutcome> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const catalog = await getCatalogForValidation();
    return validateAgainstCatalog(input, catalog);
  }
  const { data, error } = await supabase.rpc("validate_product_submission", {
    p_nama: input.nama,
    p_jenis: input.jenis,
    p_kategori: input.categoryId,
  });
  if (error || !data) {
    return {
      hasil: "abu-abu",
      skor: 0,
      produk_mirip_id: null,
      produk_mirip_nama: null,
    };
  }
  return data as SimilarityOutcome;
}

export type SubmissionInput = Omit<
  PartnerSubmission,
  | "id"
  | "status"
  | "hasil_validasi"
  | "skor_kemiripan"
  | "produk_mirip_id"
  | "catatan_admin"
  | "created_at"
  | "categories"
>;

export interface SubmissionResult {
  ok: boolean;
  error?: string;
  validasi?: SimilarityOutcome;
}

export async function createSubmission(
  input: SubmissionInput,
): Promise<SubmissionResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const validasi = await validateSubmission({
      nama: input.nama_produk,
      jenis: input.jenis_produk,
      categoryId: input.category_id,
    });
    addDemoSubmission({
      ...input,
      id: crypto.randomUUID(),
      status: "menunggu",
      hasil_validasi: validasi.hasil,
      skor_kemiripan: validasi.skor,
      produk_mirip_id: validasi.produk_mirip_id,
      catatan_admin: null,
      created_at: new Date().toISOString(),
    });
    return { ok: true, validasi };
  }

  const { data, error } = await supabase.rpc("submit_partner_submission", {
    payload: {
      nama_mitra: input.nama_mitra,
      no_wa: input.no_wa,
      email: input.email ?? "",
      alamat: input.alamat ?? "",
      nama_produk: input.nama_produk,
      jenis_produk: input.jenis_produk,
      category_id: input.category_id ?? "",
      deskripsi: input.deskripsi ?? "",
      komposisi: input.komposisi ?? "",
      harga: input.harga,
      jumlah_awal: input.jumlah_awal,
      foto_url: input.foto_url ?? "",
    },
  });
  if (error) {
    console.error("submit_partner_submission failed", { code: error.code });
    return {
      ok: false,
      error:
        error.code === "P0001"
          ? error.message
          : "Pengajuan gagal dikirim. Coba lagi atau hubungi admin.",
    };
  }
  const result = data as { id: string; validasi: SimilarityOutcome };
  return { ok: true, validasi: result.validasi };
}
