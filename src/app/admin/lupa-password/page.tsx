import Link from "next/link";
import { ResetRequestForm } from "@/components/admin/reset-request-form";

export const metadata = { title: "Lupa password admin" };

export default function LupaPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="animate-rise w-full max-w-sm">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-orange font-display text-sm font-bold text-white">
            10K
          </span>
          <span className="font-display text-xl font-bold">Lapau 10.000</span>
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold">Lupa password</h1>
        <p className="mt-1 text-sm text-brown/60">
          Masukkan email admin. Kami kirim link untuk membuat password baru.
        </p>
        <ResetRequestForm />
        <p className="mt-6 text-center text-xs text-brown/50">
          <Link href="/admin/login" className="underline">
            Kembali ke halaman masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
