"use client";

import { useActionState } from "react";
import { ajukanMitra, type PartnerFormState } from "@/app/(publik)/jadi-mitra/actions";
import { Turnstile } from "@/components/turnstile";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import type { Category } from "@/lib/types";

const initialState: PartnerFormState = {};

const resultStyles = {
  lolos: "border-leaf/30 bg-leaf-soft/60",
  "abu-abu": "border-orange/30 bg-orange/10",
  ditolak: "border-red-200 bg-red-50",
} as const;

const resultLabels = {
  lolos: "Lolos validasi",
  "abu-abu": "Perlu dicek manual",
  ditolak: "Ditolak otomatis",
} as const;

export function PartnerForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(ajukanMitra, initialState);
  const validasi = state.validasi;

  return (
    <form action={formAction} className="space-y-8">
      {state.success && validasi ? (
        <div className={`animate-rise rounded-3xl border p-5 ${resultStyles[validasi.hasil]}`}>
          <p className="font-display text-lg font-bold">
            Pengajuan terkirim: {resultLabels[validasi.hasil]}
          </p>
          <p className="mt-1 text-sm text-brown/70">
            Produk <strong>{state.produk}</strong> dengan skor kemiripan{" "}
            {validasi.skor.toFixed(2)}.
            {validasi.hasil === "ditolak" && validasi.produk_mirip_nama
              ? ` Produk sejenis sudah ada di katalog: ${validasi.produk_mirip_nama}.`
              : ""}
            {validasi.hasil === "abu-abu"
              ? " Admin akan mengecek manual apakah produk ini benar-benar berbeda."
              : ""}
          </p>
          {validasi.hasil !== "ditolak" && state.waHref ? (
            <a
              href={state.waHref}
              className="mt-4 inline-flex min-h-11 items-center rounded-full bg-leaf-deep px-5 py-2.5 text-sm font-semibold text-white hover:bg-leaf"
            >
              Lanjut ke WhatsApp
            </a>
          ) : null}
          {validasi.hasil === "ditolak" ? (
            <p className="mt-3 text-xs text-brown/60">
              Pengajuan tetap tercatat dan admin bisa meninjaunya. Kalau kamu
              yakin produknya berbeda, hubungi admin langsung.
            </p>
          ) : null}
        </div>
      ) : null}

      {state.error ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}

      <section className="rounded-3xl border border-brown/10 bg-white p-5">
        <h2 className="font-display text-lg font-semibold">Data mitra</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Nama mitra / usaha" htmlFor="nama_mitra" required>
            <Input id="nama_mitra" name="nama_mitra" required />
          </Field>
          <Field label="Nomor WhatsApp" htmlFor="no_wa" required>
            <Input id="no_wa" name="no_wa" required inputMode="tel" placeholder="0812xxxxxxx" />
          </Field>
          <Field label="Email (opsional)" htmlFor="email">
            <Input id="email" name="email" type="email" />
          </Field>
          <Field label="Alamat (opsional)" htmlFor="alamat">
            <Input id="alamat" name="alamat" />
          </Field>
        </div>
      </section>

      <section className="rounded-3xl border border-brown/10 bg-white p-5">
        <h2 className="font-display text-lg font-semibold">Produk titipan</h2>
        <p className="mt-1 text-xs text-brown/60">
          Harga jual di Lapau seragam Rp10.000. Komisimu = Rp10.000 dikurangi
          harga mitra yang kamu ajukan.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Nama produk" htmlFor="nama_produk" required>
            <Input id="nama_produk" name="nama_produk" required placeholder="Keripik Pisang" />
          </Field>
          <Field
            label="Jenis produk"
            htmlFor="jenis_produk"
            required
            hint="Satu jenis hanya boleh satu mitra. Contoh: keripik pisang."
          >
            <Input id="jenis_produk" name="jenis_produk" required placeholder="keripik pisang" />
          </Field>
          <Field label="Kategori" htmlFor="category_id">
            <Select id="category_id" name="category_id">
              <option value="">Pilih kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.nama}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Harga mitra per porsi (Rp)" htmlFor="harga" required hint="Maksimal Rp10.000.">
            <Input id="harga" name="harga" type="number" min={0} max={10000} required />
          </Field>
          <Field label="Jumlah titipan awal" htmlFor="jumlah_awal" required>
            <Input id="jumlah_awal" name="jumlah_awal" type="number" min={1} max={500} required />
          </Field>
          <Field label="Foto produk (opsional)" htmlFor="foto" hint="JPG, PNG, atau WebP, maks 5 MB.">
            <Input id="foto" name="foto" type="file" accept="image/jpeg,image/png,image/webp" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Deskripsi produk" htmlFor="deskripsi">
              <Textarea id="deskripsi" name="deskripsi" className="min-h-20" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Bahan / komposisi" htmlFor="komposisi">
              <Textarea id="komposisi" name="komposisi" className="min-h-20" />
            </Field>
          </div>
        </div>
      </section>

      <Turnstile />

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Mengirim..." : "Kirim pengajuan"}
        </Button>
        <p className="max-w-sm text-xs text-brown/50">
          Dengan mengirim, kamu setuju data dipakai untuk meninjau pengajuan dan
          dihubungi lewat WhatsApp.
        </p>
      </div>
    </form>
  );
}
