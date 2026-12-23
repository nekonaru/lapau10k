"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth";
import { uploadImage } from "@/lib/storage";

const SETTING_KEYS = [
  "nama_toko",
  "tagline",
  "alamat_toko",
  "no_wa_utama",
  "jam_buka",
  "jam_tutup",
  "batas_pesanan",
  "minimal_porsi",
  "gratis_ongkir_min",
  "batas_bayar_menit",
  "gelombang_antar",
  "moderasi_ulasan",
  "bank_nama",
  "bank_no_rekening",
  "rekening_atas_nama",
] as const;

function refresh(): void {
  revalidatePath("/admin/pengaturan");
  revalidatePath("/");
  revalidatePath("/katalog");
  revalidatePath("/checkout");
}

export async function simpanPengaturan(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const rows: Array<{ key: string; value: string }> = SETTING_KEYS.map((key) => ({
    key,
    value: String(formData.get(key) ?? "").trim().slice(0, 500),
  }));
  rows.push({
    key: "toko_buka",
    value: formData.get("toko_buka") === "on" ? "1" : "0",
  });
  const { error } = await supabase
    .from("settings")
    .upsert(rows, { onConflict: "key" });
  refresh();
  redirect(
    error
      ? `/admin/pengaturan?error=${encodeURIComponent(error.message)}`
      : "/admin/pengaturan?ok=1",
  );
}

export async function simpanZona(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const nama = String(formData.get("nama_zona") ?? "").trim();
  const tarif = Number(formData.get("tarif") ?? 0);
  if (!nama) redirect("/admin/pengaturan?error=zona");
  if (id) {
    await supabase
      .from("shipping_zones")
      .update({ nama_zona: nama, tarif })
      .eq("id", id);
  } else {
    await supabase.from("shipping_zones").insert({ nama_zona: nama, tarif });
  }
  refresh();
  redirect("/admin/pengaturan?ok=zona");
}

export async function hapusZona(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("shipping_zones").delete().eq("id", id);
  refresh();
  redirect("/admin/pengaturan?ok=zona");
}

export async function unggahQris(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const file = formData.get("qris");
  if (!(file instanceof File) || file.size === 0) {
    redirect("/admin/pengaturan?error=qris");
  }
  const uploaded = await uploadImage(supabase, "qris", file, "qris");
  if ("error" in uploaded) {
    redirect(`/admin/pengaturan?error=${encodeURIComponent(uploaded.error)}`);
  }
  const url = supabase.storage.from("qris").getPublicUrl(uploaded.path).data.publicUrl;
  await supabase
    .from("settings")
    .upsert({ key: "qris_url", value: url }, { onConflict: "key" });
  refresh();
  redirect("/admin/pengaturan?ok=qris");
}

export async function hapusQris(): Promise<void> {
  const { supabase } = await requireAdminContext();
  await supabase
    .from("settings")
    .upsert({ key: "qris_url", value: "" }, { onConflict: "key" });
  refresh();
  redirect("/admin/pengaturan?ok=qris");
}
