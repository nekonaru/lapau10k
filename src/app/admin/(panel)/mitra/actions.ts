"use server";

import { revalidatePath } from "next/cache";
import { requireAdminContext } from "@/lib/auth";

export async function ubahStatusMitra(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const current = String(formData.get("status") ?? "aktif");
  if (!id) return;
  await supabase
    .from("partners")
    .update({ status: current === "aktif" ? "nonaktif" : "aktif" })
    .eq("id", id);
  revalidatePath("/admin/mitra");
}
