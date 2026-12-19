"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdminContext } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { normalizeName, validateAgainstCatalog } from "@/lib/similarity";
import { uploadImage } from "@/lib/storage";

export interface ProductFormState {
  error?: string;
  warning?: string;
}

const schema = z.object({
  nama: z.string().trim().min(2, "Nama produk wajib diisi.").max(150),
  jenis_produk: z.string().trim().min(2, "Jenis produk wajib diisi.").max(100),
  category_id: z.string().trim().max(64).optional(),
  partner_id: z.string().trim().max(64).optional(),
  deskripsi: z.string().trim().max(2000).optional(),
  harga_mitra: z.coerce.number().min(0).max(10000, "Harga mitra maksimal Rp10.000."),
  harga_jual: z.coerce.number().min(1000),
  stok_default: z.coerce.number().int().min(0).max(1000),
  status: z.enum(["aktif", "habis", "arsip"]),
});

export async function simpanProduk(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");

  const parsed = schema.safeParse({
    nama: formData.get("nama"),
    jenis_produk: formData.get("jenis_produk"),
    category_id: formData.get("category_id") ?? "",
    partner_id: formData.get("partner_id") ?? "",
    deskripsi: formData.get("deskripsi") ?? "",
    harga_mitra: formData.get("harga_mitra"),
    harga_jual: formData.get("harga_jual"),
    stok_default: formData.get("stok_default"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Periksa isian." };
  }
  const data = parsed.data;
  const tersedia = formData.get("tersedia_hari_ini") === "on";
  const stokHarian = Number(formData.get("stok_harian") ?? data.stok_default);

  const { data: rows } = await supabase
    .from("products")
    .select("id, nama, jenis_produk, category_id")
    .neq("status", "arsip");
  const others = (rows ?? []).filter((row) => row.id !== id);
  const outcome = validateAgainstCatalog(
    {
      nama: data.nama,
      jenis: data.jenis_produk,
      categoryId: data.category_id || null,
    },
    others.map((row) => ({
      id: row.id,
      nama: row.nama,
      jenis_produk: row.jenis_produk,
      category_id: row.category_id,
    })),
  );
  const confirmed = formData.get("konfirmasi_mirip") === "on";
  if (outcome.hasil !== "lolos" && !confirmed) {
    return {
      warning: `Produk mirip dengan "${outcome.produk_mirip_nama}" (skor ${outcome.skor.toFixed(2)}, ${outcome.hasil}). Centang konfirmasi di bawah lalu simpan lagi.`,
    };
  }

  let fotoUrl: string | undefined;
  const file = formData.get("foto");
  if (file instanceof File && file.size > 0) {
    const uploaded = await uploadImage(supabase, "produk", file, "produk");
    if ("error" in uploaded) return { error: uploaded.error };
    fotoUrl = supabase.storage.from("produk").getPublicUrl(uploaded.path).data.publicUrl;
  }

  const payload = {
    nama: data.nama,
    nama_normalisasi: normalizeName(data.nama),
    jenis_produk: data.jenis_produk,
    jenis_normalisasi: normalizeName(data.jenis_produk),
    category_id: data.category_id || null,
    partner_id: data.partner_id || null,
    deskripsi: data.deskripsi || null,
    harga_mitra: data.harga_mitra,
    harga_jual: data.harga_jual,
    stok_default: data.stok_default,
    stok_harian: Number.isFinite(stokHarian) ? stokHarian : data.stok_default,
    tersedia_hari_ini: tersedia,
    status: data.status,
  };

  if (id) {
    const { error } = await supabase
      .from("products")
      .update(fotoUrl ? { ...payload, foto_url: fotoUrl } : payload)
      .eq("id", id);
    if (error) return { error: error.message };
  } else {
    let slug = slugify(data.nama);
    const { data: clash } = await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (clash) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    const { error } = await supabase.from("products").insert({
      ...payload,
      slug,
      foto_url: fotoUrl ?? null,
    });
    if (error) return { error: error.message };
  }

  revalidatePath("/admin/produk");
  revalidatePath("/katalog");
  redirect("/admin/produk");
}

export async function arsipkanProduk(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("products").update({ status: "arsip" }).eq("id", id);
  revalidatePath("/admin/produk");
  revalidatePath("/katalog");
}
