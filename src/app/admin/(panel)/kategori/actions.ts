"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminContext } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function simpanKategori(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  const nama = String(formData.get("nama") ?? "").trim();
  const urutan = Number(formData.get("urutan") ?? 0);
  if (!nama) redirect("/admin/kategori?error=nama");

  if (id) {
    await supabase.from("categories").update({ nama, urutan }).eq("id", id);
  } else {
    await supabase
      .from("categories")
      .insert({ nama, slug: slugify(nama), urutan });
  }
  revalidatePath("/admin/kategori");
  revalidatePath("/katalog");
  redirect("/admin/kategori");
}

export async function hapusKategori(formData: FormData): Promise<void> {
  const { supabase } = await requireAdminContext();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);
  if ((count ?? 0) > 0) redirect("/admin/kategori?error=dipakai");
  await supabase.from("categories").delete().eq("id", id);
  revalidatePath("/admin/kategori");
  revalidatePath("/katalog");
  redirect("/admin/kategori");
}
