import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatRating, formatRupiah } from "@/lib/format";
import { isProductAvailable, type Product } from "@/lib/types";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const available = isProductAvailable(product);

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-brown/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brown/20 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
        {product.foto_url ? (
          <Image
            src={product.foto_url}
            alt={product.nama}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={priority}
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="grid h-full place-items-center font-display text-3xl text-brown/25">
            10K
          </span>
        )}
        <div className="absolute left-3 top-3">
          <Badge tone={available ? "leaf" : "neutral"}>
            {available ? "Tersedia" : "Habis"}
          </Badge>
        </div>
        {product.rating_jumlah ? (
          <div className="absolute right-3 top-3 rounded-full bg-white/95 px-2 py-0.5 text-xs font-bold text-brown shadow-sm">
            ★ {formatRating(product.rating_rata ?? 0)}
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-brown/50">
          {product.categories?.nama ?? "Menu"}
        </p>
        <h3 className="font-display text-lg font-semibold leading-tight transition-colors group-hover:text-orange-deep">
          {product.nama}
        </h3>
        {product.partners?.nama ? (
          <p className="text-xs text-brown/60">oleh {product.partners.nama}</p>
        ) : null}
        <div className="mt-auto flex items-baseline justify-between pt-3">
          <span className="font-display text-lg font-bold text-brown">
            {formatRupiah(product.harga_jual)}
          </span>
          <span className="text-xs text-brown/50">
            {available ? `sisa ${product.stok_harian}` : "stok habis"}
          </span>
        </div>
      </div>
    </Link>
  );
}
