import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdminContext } from "@/lib/auth";
import type { Category, Partner, Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = { title: "Edit produk" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdminContext();
  const [{ data: product }, { data: categories }, { data: partners }] =
    await Promise.all([
      supabase.from("products").select("*").eq("id", id).maybeSingle(),
      supabase.from("categories").select("id, nama, slug, urutan").order("urutan"),
      supabase.from("partners").select("id, nama").order("nama"),
    ]);

  if (!product) notFound();

  return (
    <div className="space-y-4">
      <div>
        <Link href="/admin/produk" className="text-sm text-brown/50 hover:text-orange-deep">
          Kembali ke produk
        </Link>
        <h1 className="font-display text-2xl font-bold">Edit {product.nama}</h1>
      </div>
      <ProductForm
        product={product as Product}
        categories={(categories ?? []) as Category[]}
        partners={(partners ?? []) as Pick<Partner, "id" | "nama">[]}
      />
    </div>
  );
}
