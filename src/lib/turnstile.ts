export async function verifyTurnstile(
  token: string | null,
): Promise<{ ok: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true };
  if (!token) return { ok: false, error: "Selesaikan verifikasi keamanan." };
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    },
  );
  const result = (await response.json()) as { success?: boolean };
  if (!result.success) {
    return { ok: false, error: "Verifikasi keamanan gagal, coba lagi." };
  }
  return { ok: true };
}
