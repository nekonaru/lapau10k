import { redirect } from "next/navigation";
import Link from "next/link";
import { login } from "@/app/admin/login/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { getAdminUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata = { title: "Masuk admin" };

const errors: Record<string, string> = {
  invalid: "Email atau password salah.",
  empty: "Email dan password wajib diisi.",
  config: "Supabase belum dikonfigurasi.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (isSupabaseConfigured) {
    const admin = await getAdminUser();
    if (admin) redirect("/admin");
  }
  const { error } = await searchParams;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-brown p-10 text-cream lg:flex">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-orange font-display text-sm font-bold text-white">
            10K
          </span>
          <span className="font-display text-xl font-bold">Lapau 10.000</span>
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold">Panel admin</h1>
          <p className="mt-2 max-w-sm text-sm text-cream/70">
            Kelola pesanan, katalog harian, pengajuan mitra, dan pembayaran
            komisi dari satu tempat.
          </p>
        </div>
        <p className="text-xs text-cream/50">
          Akun login dibuat per shift admin.
        </p>
      </div>

      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <h2 className="font-display text-2xl font-bold">Masuk</h2>
          <p className="mt-1 text-sm text-brown/60">
            Pakai akun admin yang diberikan pemilik.
          </p>

          {error ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {errors[error] ?? "Gagal masuk."}
            </p>
          ) : null}

          {isSupabaseConfigured ? (
            <form action={login} className="mt-6 space-y-4">
              <Field label="Email" htmlFor="email" required>
                <Input id="email" name="email" type="email" required autoComplete="email" />
              </Field>
              <Field label="Password" htmlFor="password" required>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                />
              </Field>
              <Button type="submit" className="w-full" size="lg">
                Masuk
              </Button>
            </form>
          ) : (
            <div className="mt-6 rounded-2xl border border-orange/30 bg-orange/10 p-4 text-sm text-brown/80">
              <p className="font-semibold">Supabase belum dikonfigurasi</p>
              <p className="mt-1 text-xs">
                Isi <code>.env.local</code> dari <code>.env.example</code>, jalankan
                migrasi di folder <code>supabase/migrations</code>, lalu buat akun
                admin pertama. Langkah lengkapnya ada di{" "}
                <code>supabase/README.md</code>.
              </p>
              <p className="mt-2 text-xs">
                Situs publik tetap jalan dalam mode demo dengan data contoh.
              </p>
            </div>
          )}

          <p className="mt-6 text-center text-xs text-brown/50">
            <Link href="/" className="underline">
              Kembali ke website
            </Link>
          </p>
          <p className="mt-2 text-xs text-brown/50">
            <Link href="/privasi" className="underline">
              Kebijakan privasi
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
