"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-orange font-display text-lg font-bold text-white">
        10K
      </span>
      <h1 className="mt-5 font-display text-3xl font-bold">Ada yang salah</h1>
      <p className="mt-2 text-sm text-brown/70">
        Halaman gagal dimuat. Coba lagi, biasanya berhasil setelah percobaan
        kedua.
      </p>
      {error.digest ? (
        <p className="mt-2 text-xs text-brown/40">Kode: {error.digest}</p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={reset}>
          Coba lagi
        </Button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-brown/20 px-5 py-2.5 text-sm font-semibold hover:bg-cream-deep"
        >
          Beranda
        </Link>
      </div>
    </div>
  );
}
