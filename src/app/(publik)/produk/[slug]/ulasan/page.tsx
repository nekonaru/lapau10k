import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewList } from "@/components/review-list";
import { StarRating } from "@/components/star-rating";
import { formatRating } from "@/lib/format";
import { getProductBySlug } from "@/lib/data/catalog";
import { getProductReviews } from "@/lib/data/reviews";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  return { title: `Ulasan ${product.nama}` };
}

export default async function ProductReviewsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const reviews = await getProductReviews(product.id);
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));
  const max = Math.max(1, ...counts.map((entry) => entry.count));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-xs text-brown/50">
        <Link href="/katalog" className="hover:text-orange-deep">
          Katalog
        </Link>{" "}
        /{" "}
        <Link href={`/produk/${product.slug}`} className="hover:text-orange-deep">
          {product.nama}
        </Link>{" "}
        / <span className="text-brown">Ulasan</span>
      </nav>

      <h1 className="mt-3 font-display text-3xl font-bold">
        Ulasan {product.nama}
      </h1>

      <section className="mt-5 flex flex-wrap items-center gap-6 rounded-3xl border border-brown/10 bg-white p-5">
        <div className="text-center">
          <p className="font-display text-4xl font-bold">
            {formatRating(product.rating_rata ?? 0)}
          </p>
          <StarRating value={product.rating_rata ?? 0} className="mt-1" />
          <p className="mt-1 text-xs text-brown/50">
            {reviews.length} ulasan
          </p>
        </div>
        <ul className="min-w-48 flex-1 space-y-1">
          {counts.map((entry) => (
            <li key={entry.star} className="flex items-center gap-2 text-xs">
              <span className="w-8 text-brown/60">{entry.star}★</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-cream-deep">
                <span
                  className="block h-full rounded-full bg-orange-deep"
                  style={{ width: `${(entry.count / max) * 100}%` }}
                />
              </span>
              <span className="w-6 text-right text-brown/50">{entry.count}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-5 rounded-3xl border border-brown/10 bg-white p-5">
        <ReviewList reviews={reviews} />
      </section>

      <Link
        href={`/produk/${product.slug}`}
        className="mt-6 inline-block text-sm font-semibold text-orange-deep hover:underline"
      >
        Kembali ke {product.nama}
      </Link>
    </div>
  );
}
