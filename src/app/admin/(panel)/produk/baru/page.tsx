import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdminContext } from "@/lib/auth";
import type { Category, Partner } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Tambah produk" };

export default async function NewProductPage() {
  const { supabase } = await requireAdminContext();
  const [{ data: categories }, { data: partners }] = await Promise.all([
    supabase.from("categories").select("id, nama, slug, urutan").order("urutan"),
    supabase.from("partners").select("id, nama").order("nama"),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/produk" className="text-sm text-brown/50 hover:text-orange-deep">
          Kembali ke produk
        </Link>
        <h1 className="font-display text-2xl font-bold">Tambah produk</h1>
      </div>
      <ProductForm
        categories={(categories ?? []) as Category[]}
        partners={(partners ?? []) as Pick<Partner, "id" | "nama">[]}
      />
    </div>
  );
}
