"use server";

import { redirect } from "next/navigation";
import { siteUrl } from "@/lib/env";
import { logSecurityEvent } from "@/lib/security-log";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LoginState {
  error?: string;
}

export interface ResetState {
  error?: string;
  message?: string;
}

export interface PasswordState {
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

export async function kirimResetPassword(
  _prev: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Email wajib diisi." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi di server." };

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/admin/reset-password`,
  });
  if (error) {
    console.error("reset_password_failed", { code: error.code });
  }
  logSecurityEvent("admin_password_reset_requested");
  // Same answer whether or not the email exists.
  return {
    message:
      "Kalau email terdaftar, link reset sudah dikirim. Cek inbox dan folder spam.",
  };
}

export async function simpanPasswordBaru(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  const code = String(formData.get("code") ?? "");
  const password = String(formData.get("password") ?? "");
  const konfirmasi = String(formData.get("konfirmasi") ?? "");

  if (!code) return { error: "Link tidak membawa kode. Minta link baru." };
  if (password.length < 8) {
    return { error: "Password minimal 8 karakter." };
  }
  if (password !== konfirmasi) {
    return { error: "Konfirmasi password tidak sama." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { error: "Supabase belum dikonfigurasi di server." };

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) {
    return { error: "Link tidak valid atau sudah kedaluwarsa. Minta link baru." };
  }
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  logSecurityEvent("admin_password_reset_completed");
  redirect("/admin");
}
