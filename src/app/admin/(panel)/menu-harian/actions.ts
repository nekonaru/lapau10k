"use server";

import { revalidatePath } from "next/cache";
import { requireAdminContext } from "@/lib/auth";

export async function aturKetersediaan(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const tersedia = String(formData.get("tersedia") ?? "0") === "1";
  if (!id) return;
  await supabase
    .from("products")
    .update({ tersedia_hari_ini: tersedia })
    .eq("id", id);
  revalidatePath("/admin/menu-harian");
  revalidatePath("/katalog");
}

export async function aturStokHarian(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const stok = Math.max(0, Number(formData.get("stok_harian") ?? 0));
  if (!id || !Number.isFinite(stok)) return;
  await supabase.from("products").update({ stok_harian: stok }).eq("id", id);
  revalidatePath("/admin/menu-harian");
  revalidatePath("/katalog");
}
