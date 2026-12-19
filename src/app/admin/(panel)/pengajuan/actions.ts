"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth";

function refresh(id?: string): void {
  revalidatePath("/admin");
  revalidatePath("/admin/pengajuan");
  if (id) revalidatePath(`/admin/pengajuan/${id}`);
}

export async function terimaPengajuan(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const { data, error } = await supabase.rpc("accept_submission", {
    p_submission_id: id,
  });
  if (error) {
    redirect(`/admin/pengajuan/${id}?error=${encodeURIComponent(error.message)}`);
  }
  refresh(id);
  revalidatePath("/admin/produk");
  redirect(`/admin/produk/${data}`);
}

export async function tolakPengajuan(formData: FormData): Promise<void> {
  const { admin, supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const catatan = String(formData.get("catatan_admin") ?? "").trim();
  await supabase
    .from("partner_submissions")
    .update({
      status: "ditolak",
      catatan_admin: catatan || null,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id);
  refresh(id);
  redirect("/admin/pengajuan");
}

export async function simpanCatatanPengajuan(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const catatan = String(formData.get("catatan_admin") ?? "");
  await supabase
    .from("partner_submissions")
    .update({ catatan_admin: catatan })
    .eq("id", id);
  refresh(id);
  redirect(`/admin/pengajuan/${id}`);
}
