"use server";

import { revalidatePath } from "next/cache";
import { requireAdminContext } from "@/lib/auth";

function refresh(): void {
  revalidatePath("/admin/ulasan");
  revalidatePath("/", "layout");
}

async function setStatus(
  formData: FormData,
  status: "tampil" | "disembunyikan",
): Promise<void> {
  const { admin, supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase
    .from("reviews")
    .update({
      status,
      moderated_at: new Date().toISOString(),
      moderated_by: admin.id,
    })
    .eq("id", id);
  refresh();
}

export async function tampilkanUlasan(formData: FormData): Promise<void> {
  await setStatus(formData, "tampil");
}

export async function sembunyikanUlasan(formData: FormData): Promise<void> {
  await setStatus(formData, "disembunyikan");
}

export async function hapusUlasan(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("reviews").delete().eq("id", id);
  refresh();
}
