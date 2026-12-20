import Link from "next/link";
import { NewPasswordForm } from "@/components/admin/new-password-form";

export const metadata = { title: "Password baru admin" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="animate-rise w-full max-w-sm">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-orange font-display text-sm font-bold text-white">
            10K
          </span>
          <span className="font-display text-xl font-bold">Lapau 10.000</span>
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold">Password baru</h1>

        {code ? (
          <>
            <p className="mt-1 text-sm text-brown/60">
              Masukkan password baru untuk akun admin.
            </p>
            <NewPasswordForm code={code} />
          </>
        ) : (
          <p className="mt-2 text-sm text-brown/70">
            Link ini tidak membawa kode. Minta link baru dari halaman{" "}
            <Link href="/admin/lupa-password" className="underline">
              lupa password
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}
