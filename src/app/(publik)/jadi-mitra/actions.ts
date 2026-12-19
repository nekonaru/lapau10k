"use server";

import { z } from "zod";
import { getActiveShift, getSettings } from "@/lib/data/settings";
import { createSubmission } from "@/lib/data/submissions";
import type { SimilarityOutcome } from "@/lib/similarity";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { uploadImage } from "@/lib/storage";
import { verifyTurnstile } from "@/lib/turnstile";
import { buildPartnerMessage, normalizePhone, waLink } from "@/lib/whatsapp";

export interface PartnerFormState {
  error?: string;
  success?: boolean;
  validasi?: SimilarityOutcome;
  waHref?: string | null;
  produk?: string;
}

const schema = z.object({
  nama_mitra: z.string().trim().min(2, "Nama mitra minimal 2 huruf.").max(150),
  no_wa: z.string().trim().min(9, "Nomor WhatsApp tidak valid.").max(20),
  email: z.union([z.string().trim().email("Email tidak valid.").max(200), z.literal("")]),
  alamat: z.string().trim().max(300).optional(),
  nama_produk: z.string().trim().min(2, "Nama produk wajib diisi.").max(150),
  jenis_produk: z.string().trim().min(2, "Jenis produk wajib diisi.").max(100),
  category_id: z.string().trim().max(64).optional(),
  deskripsi: z.string().trim().max(1000).optional(),
  komposisi: z.string().trim().max(1000).optional(),
  harga: z.coerce
    .number()
    .int("Harga harus angka bulat.")
    .min(0)
    .max(10000, "Harga mitra tidak boleh di atas Rp10.000."),
  jumlah_awal: z.coerce.number().int().min(1).max(500),
});

export async function ajukanMitra(
  _prev: PartnerFormState,
  formData: FormData,
): Promise<PartnerFormState> {
  const parsed = schema.safeParse({
    nama_mitra: formData.get("nama_mitra"),
    no_wa: formData.get("no_wa"),
    email: formData.get("email") ?? "",
    alamat: formData.get("alamat") ?? "",
    nama_produk: formData.get("nama_produk"),
    jenis_produk: formData.get("jenis_produk"),
    category_id: formData.get("category_id") ?? "",
    deskripsi: formData.get("deskripsi") ?? "",
    komposisi: formData.get("komposisi") ?? "",
    harga: formData.get("harga"),
    jumlah_awal: formData.get("jumlah_awal"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Periksa isian." };
  }
  const data = parsed.data;

  const turnstile = await verifyTurnstile(
    formData.get("cf-turnstile-response")?.toString() ?? null,
  );
  if (!turnstile.ok) return { error: turnstile.error };

  let fotoUrl: string | null = null;
  const file = formData.get("foto");
  if (file instanceof File && file.size > 0) {
    const storageClient = createSupabaseAdminClient();
    if (!storageClient) {
      return {
        error:
          "Unggah foto belum tersedia di server. Kirim pengajuan tanpa foto atau hubungi admin.",
      };
    }
    const uploaded = await uploadImage(storageClient, "pengajuan", file, "mitra");
    if ("error" in uploaded) return { error: uploaded.error };
    fotoUrl = uploaded.path;
  }

  const result = await createSubmission({
    nama_mitra: data.nama_mitra,
    no_wa: normalizePhone(data.no_wa),
    email: data.email || null,
    alamat: data.alamat || null,
    nama_produk: data.nama_produk,
    jenis_produk: data.jenis_produk,
    category_id: data.category_id || null,
    deskripsi: data.deskripsi || null,
    komposisi: data.komposisi || null,
    harga: data.harga,
    jumlah_awal: data.jumlah_awal,
    foto_url: fotoUrl,
  });
  if (!result.ok || !result.validasi) {
    return { error: result.error ?? "Gagal menyimpan pengajuan." };
  }

  const [settings, shift] = await Promise.all([getSettings(), getActiveShift()]);
  const waHref = waLink(
    shift?.no_wa || settings.no_wa_utama,
    buildPartnerMessage({
      namaMitra: data.nama_mitra,
      noWa: normalizePhone(data.no_wa),
      namaProduk: data.nama_produk,
      jenisProduk: data.jenis_produk,
      hasil: result.validasi.hasil,
      skor: result.validasi.skor,
    }),
  );

  return {
    success: true,
    validasi: result.validasi,
    waHref,
    produk: data.nama_produk,
  };
}
