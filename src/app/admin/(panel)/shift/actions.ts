"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth";

export async function simpanShift(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const nama = String(formData.get("nama_shift") ?? "").trim();
  if (!nama) redirect("/admin/shift?error=nama");
  const payload = {
    nama_shift: nama,
    no_wa: String(formData.get("no_wa") ?? "").trim(),
    jam_mulai: String(formData.get("jam_mulai") ?? "08:00"),
    jam_selesai: String(formData.get("jam_selesai") ?? "21:00"),
    aktif: formData.get("aktif") === "on",
  };
  if (id) {
    await supabase.from("admin_shifts").update(payload).eq("id", id);
  } else {
    await supabase.from("admin_shifts").insert(payload);
  }
  revalidatePath("/admin/shift");
  revalidatePath("/");
  redirect("/admin/shift");
}
