import { formatRating } from "@/lib/format";

export function StarRating({
  value,
  showValue = false,
  className = "",
}: {
  value: number;
  showValue?: boolean;
  className?: string;
}) {
  const rounded = Math.round(value);
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        role="img"
        aria-label={`Rating ${formatRating(value)} dari 5`}
        className="inline-flex items-center gap-0.5"
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            aria-hidden
            className={`text-sm leading-none ${
              star <= rounded ? "text-orange-deep" : "text-brown/20"
            }`}
          >
            ★
          </span>
        ))}
      </span>
      {showValue ? (
        <span className="text-xs font-semibold text-brown/70">
          {formatRating(value)}
        </span>
      ) : null}
    </span>
  );
}
