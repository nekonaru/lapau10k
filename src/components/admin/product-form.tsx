"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { simpanProduk, type ProductFormState } from "@/app/admin/(panel)/produk/actions";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/field";
import { formatRupiah } from "@/lib/format";
import type { Category, Partner, Product } from "@/lib/types";

const initialState: ProductFormState = {};

export function ProductForm({
  product,
  categories,
  partners,
}: {
  product?: Product;
  categories: Category[];
  partners: Pick<Partner, "id" | "nama">[];
}) {
  const [state, formAction, pending] = useActionState(simpanProduk, initialState);
  const stokHarian = product?.stok_harian ?? product?.stok_default ?? 0;

  return (
    <form action={formAction} className="space-y-6">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      {state.error ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}
      {state.warning ? (
        <div className="rounded-2xl border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-brown/80">
          <p>{state.warning}</p>
          <div className="mt-3">
            <Checkbox
              name="konfirmasi_mirip"
              label="Saya sudah cek, produk ini memang berbeda dari yang mirip."
            />
          </div>
        </div>
      ) : null}

      <section className="rounded-2xl border border-brown/10 bg-white p-5">
        <h2 className="font-display text-lg font-semibold">Informasi produk</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Nama produk" htmlFor="nama" required>
            <Input id="nama" name="nama" required defaultValue={product?.nama} />
          </Field>
          <Field
            label="Jenis produk baku"
            htmlFor="jenis_produk"
            required
            hint="Contoh: keripik pisang. Satu jenis hanya untuk satu mitra."
          >
            <Input id="jenis_produk" name="jenis_produk" required defaultValue={product?.jenis_produk} />
          </Field>
          <Field label="Kategori" htmlFor="category_id">
            <Select id="category_id" name="category_id" defaultValue={product?.category_id ?? ""}>
              <option value="">Tanpa kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.nama}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Mitra" htmlFor="partner_id">
            <Select id="partner_id" name="partner_id" defaultValue={product?.partner_id ?? ""}>
              <option value="">Tanpa mitra</option>
              {partners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.nama}
                </option>
              ))}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Deskripsi" htmlFor="deskripsi">
              <Textarea id="deskripsi" name="deskripsi" className="min-h-20" defaultValue={product?.deskripsi ?? ""} />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-brown/10 bg-white p-5">
        <h2 className="font-display text-lg font-semibold">Harga dan stok</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Harga jual (Rp)" htmlFor="harga_jual" required>
            <Input
              id="harga_jual"
              name="harga_jual"
              type="number"
              min={1000}
              required
              defaultValue={product?.harga_jual ?? 10000}
            />
          </Field>
          <Field
            label="Harga mitra (Rp)"
            htmlFor="harga_mitra"
            required
            hint="Komisi Lapau = harga jual dikurangi harga mitra."
          >
            <Input
              id="harga_mitra"
              name="harga_mitra"
              type="number"
              min={0}
              max={10000}
              required
              defaultValue={product?.harga_mitra ?? 0}
            />
          </Field>
          <Field label="Stok harian default" htmlFor="stok_default" required>
            <Input
              id="stok_default"
              name="stok_default"
              type="number"
              min={0}
              max={1000}
              required
              defaultValue={product?.stok_default ?? 0}
            />
          </Field>
          <Field label="Stok hari ini" htmlFor="stok_harian">
            <Input
              id="stok_harian"
              name="stok_harian"
              type="number"
              min={0}
              max={1000}
              defaultValue={stokHarian}
            />
          </Field>
          <Field label="Status" htmlFor="status">
            <Select id="status" name="status" defaultValue={product?.status ?? "aktif"}>
              <option value="aktif">Aktif</option>
              <option value="habis">Habis</option>
              <option value="arsip">Arsip</option>
            </Select>
          </Field>
          <div className="flex items-end pb-2">
            <Checkbox
              name="tersedia_hari_ini"
              label="Tersedia hari ini"
              defaultChecked={product?.tersedia_hari_ini ?? true}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-brown/10 bg-white p-5">
        <h2 className="font-display text-lg font-semibold">Foto</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          {product?.foto_url ? (
            <div className="relative h-20 w-20 overflow-hidden rounded-xl bg-cream-deep">
              <Image src={product.foto_url} alt={product.nama} fill sizes="80px" className="object-cover" />
            </div>
          ) : null}
          <div className="min-w-48 flex-1">
            <Field label="Ganti foto" htmlFor="foto" hint="JPG, PNG, atau WebP, maks 5 MB.">
              <Input id="foto" name="foto" type="file" accept="image/jpeg,image/png,image/webp" />
            </Field>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan produk"}
        </Button>
        <Link href="/admin/produk" className="text-sm font-semibold text-brown/60 hover:text-brown">
          Batal
        </Link>
        {product ? (
          <span className="text-xs text-brown/40">
            Harga jual saat ini {formatRupiah(product.harga_jual)}
          </span>
        ) : null}
      </div>
    </form>
  );
}
