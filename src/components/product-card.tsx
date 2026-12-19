import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/format";
import { isProductAvailable, type Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const available = isProductAvailable(product);

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-brown/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
        {product.foto_url ? (
          <Image
            src={product.foto_url}
            alt={product.nama}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="grid h-full place-items-center font-display text-3xl text-brown/30">
            10K
          </span>
        )}
        <div className="absolute left-3 top-3">
          <Badge tone={available ? "leaf" : "neutral"}>
            {available ? "Tersedia" : "Habis"}
          </Badge>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-brown/50">
          {product.categories?.nama ?? "Menu"}
        </p>
        <h3 className="font-display text-lg font-semibold leading-tight">
          {product.nama}
        </h3>
        {product.partners?.nama ? (
          <p className="text-xs text-brown/60">oleh {product.partners.nama}</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="rounded-full bg-leaf-soft px-3 py-1 text-sm font-bold text-leaf">
            {formatRupiah(product.harga_jual)}
          </span>
          <span className="text-sm font-semibold text-orange group-hover:underline">
            Lihat
          </span>
        </div>
      </div>
    </Link>
  );
}
