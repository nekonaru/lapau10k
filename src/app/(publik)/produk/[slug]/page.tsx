import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { OpenReviewForm } from "@/components/open-review-form";
import { ProductCard } from "@/components/product-card";
import { ReviewList } from "@/components/review-list";
import { StarRating } from "@/components/star-rating";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/format";
import { getProductBySlug, getProducts } from "@/lib/data/catalog";
import { getProductReviews } from "@/lib/data/reviews";
import { isProductAvailable } from "@/lib/types";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  return {
    title: product.nama,
    description:
      product.deskripsi ??
      `${product.nama} di Lapau 10.000, serba Rp10.000.`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const available = isProductAvailable(product);
  const [related, reviews] = await Promise.all([
    getProducts({ kategori: product.categories?.slug }).then((entries) =>
      entries.filter((entry) => entry.id !== product.id).slice(0, 4),
    ),
    getProductReviews(product.id, 5),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-xs text-brown/50">
        <Link href="/" className="hover:text-orange-deep">
          Beranda
        </Link>{" "}
        /{" "}
        <Link href="/katalog" className="hover:text-orange-deep">
          Katalog
        </Link>{" "}
        / <span className="text-brown">{product.nama}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="animate-rise relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-brown/10 bg-cream-deep">
          {product.foto_url ? (
            <Image
              src={product.foto_url}
              alt={product.nama}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          ) : (
            <span className="grid h-full place-items-center font-display text-5xl text-brown/25">
              10K
            </span>
          )}
        </div>

        <div className="animate-rise delay-1 lg:sticky lg:top-24 lg:h-fit">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brown">{product.categories?.nama ?? "Menu"}</Badge>
            <Badge tone={available ? "leaf" : "neutral"}>
              {available
                ? `Tersedia, sisa ${product.stok_harian}`
                : "Habis hari ini"}
            </Badge>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            {product.nama}
          </h1>
          {product.partners?.nama ? (
            <p className="mt-1 text-sm text-brown/60">
              Dititipkan oleh {product.partners.nama}
            </p>
          ) : null}

          <div className="mt-4 flex items-baseline gap-2">
            <p className="font-display text-3xl font-bold text-brown">
              {formatRupiah(product.harga_jual)}
            </p>
            <span className="text-sm text-brown/50">per porsi</span>
          </div>
          {product.rating_jumlah ? (
            <div className="mt-2 flex items-center gap-2">
              <StarRating value={product.rating_rata ?? 0} showValue />
              <span className="text-xs text-brown/50">
                {product.rating_jumlah} ulasan
              </span>
            </div>
          ) : null}

          {product.deskripsi ? (
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-brown/75">
              {product.deskripsi}
            </p>
          ) : null}

          <div className="mt-6">
            <AddToCart product={product} available={available} />
          </div>

          <dl className="mt-8 grid gap-4 rounded-2xl border border-brown/10 bg-white p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-brown/50">Jenis produk</dt>
              <dd className="font-semibold">{product.jenis_produk || "-"}</dd>
            </div>
            <div>
              <dt className="text-brown/50">Harga</dt>
              <dd className="font-semibold">Seragam Rp10.000</dd>
            </div>
            <div>
              <dt className="text-brown/50">Stok hari ini</dt>
              <dd className="font-semibold">{product.stok_harian} porsi</dd>
            </div>
            <div>
              <dt className="text-brown/50">Pengiriman</dt>
              <dd className="font-semibold">
                GoSend per gelombang atau ambil di tempat
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-12 rounded-3xl border border-brown/10 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold">Ulasan pembeli</h2>
            {product.rating_jumlah ? (
              <div className="mt-1 flex items-center gap-2">
                <StarRating value={product.rating_rata ?? 0} showValue />
                <span className="text-xs text-brown/50">
                  dari {product.rating_jumlah} ulasan
                </span>
              </div>
            ) : null}
          </div>
          {product.rating_jumlah ? (
            <Link
              href={`/produk/${product.slug}/ulasan`}
              className="text-sm font-semibold text-orange-deep hover:underline"
            >
              Semua ulasan
            </Link>
          ) : null}
        </div>
        <div className="mt-3">
          <ReviewList reviews={reviews} />
        </div>
        <div className="mt-6 border-t border-brown/10 pt-5">
          <h3 className="font-display text-lg font-semibold">Tulis ulasan</h3>
          <p className="mt-1 text-xs text-brown/60">
            Boleh tanpa membeli lewat website. Ulasan tampil setelah disetujui
            admin.
          </p>
          <div className="mt-3 max-w-md">
            <OpenReviewForm productId={product.id} targetLabel={product.nama} />
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold">
            Menu lain di kategori ini
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((entry) => (
              <ProductCard key={entry.id} product={entry} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
