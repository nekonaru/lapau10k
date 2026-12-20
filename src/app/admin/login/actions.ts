"use server";

import { redirect } from "next/navigation";
import { logSecurityEvent } from "@/lib/security-log";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LoginState {
  error?: string;
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi di server." };

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    logSecurityEvent("admin_login_failed");
    return { error: "Email atau password salah." };
  }
  logSecurityEvent("admin_login_success");
  redirect("/admin");
}
