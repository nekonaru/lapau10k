import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-orange-deep font-display text-lg font-bold text-white">
        10K
      </span>
      <h1 className="mt-5 font-display text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-brown/70">
        Menu yang kamu cari mungkin sudah habis atau tautannya salah.
      </p>
      <div className="mt-6 flex gap-3">
        <ButtonLink href="/katalog">Lihat katalog</ButtonLink>
        <Link
          href="/"
          className="inline-flex items-center rounded-full border border-brown/20 px-5 py-2.5 text-sm font-semibold hover:bg-cream-deep"
        >
          Beranda
        </Link>
      </div>
    </div>
  );
}
