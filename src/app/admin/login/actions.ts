"use server";

import { redirect } from "next/navigation";
import { logSecurityEvent } from "@/lib/security-log";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function login(formData: FormData): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login?error=config");

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/admin/login?error=empty");

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    logSecurityEvent("admin_login_failed");
    redirect("/admin/login?error=invalid");
  }
  logSecurityEvent("admin_login_success");
  redirect("/admin");
}
