export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

const hasUrl = Boolean(supabaseUrl);
const hasKey = Boolean(supabaseAnonKey);
if (hasUrl !== hasKey) {
  throw new Error(
    "Konfigurasi Supabase tidak lengkap: isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY sekaligus.",
  );
}

export const isSupabaseConfigured = hasUrl && hasKey;

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const turnstileSiteKey =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
