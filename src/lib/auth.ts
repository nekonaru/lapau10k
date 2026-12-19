import type { SupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminUser {
  id: string;
  email: string | null;
  nama: string;
  shiftId: string | null;
}

export async function getAdminUser(): Promise<AdminUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("admin_users")
    .select("id, nama, shift_id")
    .eq("id", user.id)
    .maybeSingle();
  if (!data) return null;
  return {
    id: user.id,
    email: user.email ?? null,
    nama: data.nama as string,
    shiftId: (data.shift_id as string | null) ?? null,
  };
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function requireAdminContext(): Promise<{
  admin: AdminUser;
  supabase: SupabaseClient;
}> {
  const admin = await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");
  return { admin, supabase };
}
