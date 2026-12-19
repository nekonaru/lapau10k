"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth";

function refresh(id: string): void {
  revalidatePath("/admin");
  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${id}`);
}

function fail(id: string, message: string): never {
  redirect(`/admin/pesanan/${id}?error=${encodeURIComponent(message)}`);
}

export async function tandaiLunas(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const { error } = await supabase.rpc("mark_order_paid", { p_order_id: id });
  if (error) fail(id, error.message);
  refresh(id);
  redirect(`/admin/pesanan/${id}`);
}

export async function ubahStatusPesanan(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const { error } = await supabase.rpc("set_order_status", {
    p_order_id: id,
    p_status: status,
  });
  if (error) fail(id, error.message);
  refresh(id);
  redirect(`/admin/pesanan/${id}`);
}

export async function batalkanPesanan(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const { error } = await supabase.rpc("cancel_order", { p_order_id: id });
  if (error) fail(id, error.message);
  refresh(id);
  redirect(`/admin/pesanan/${id}`);
}

export async function simpanCatatanAdmin(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const catatan = String(formData.get("catatan_admin") ?? "");
  await supabase.from("orders").update({ catatan_admin: catatan }).eq("id", id);
  refresh(id);
  redirect(`/admin/pesanan/${id}`);
}

export async function unggahBukti(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const file = formData.get("bukti");
  if (!(file instanceof File) || file.size === 0) fail(id, "Pilih file bukti dulu.");
  const { uploadImage } = await import("@/lib/storage");
  const uploaded = await uploadImage(supabase, "bukti", file, "pesanan");
  if ("error" in uploaded) fail(id, uploaded.error);
  await supabase.from("orders").update({ bukti_url: uploaded.path }).eq("id", id);
  refresh(id);
  redirect(`/admin/pesanan/${id}`);
}
