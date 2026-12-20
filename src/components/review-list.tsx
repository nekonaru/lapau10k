import { StarRating } from "@/components/star-rating";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";

export function ReviewList({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-brown/50">Belum ada ulasan.</p>;
  }
  return (
    <ul className="divide-y divide-brown/10">
      {reviews.map((review) => (
        <li key={review.id} className="py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">
              {review.nama_tampil || "Pembeli"}
            </p>
            <span className="text-xs text-brown/40">
              {formatDate(review.created_at)}
            </span>
          </div>
          <StarRating value={review.rating} className="mt-1" />
          {review.komentar ? (
            <p className="mt-1 text-sm leading-relaxed text-brown/75">
              {review.komentar}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
