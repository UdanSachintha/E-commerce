import { Star } from "lucide-react";

function normalizeRating(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.min(5, Math.max(0, number));
}

export default function StarRating({
  rating = 0,
  size = 18,
  className = "",
}) {
  const value = normalizeRating(rating);

  return (
    <span
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
      className={`inline-flex shrink-0 items-center gap-0.5 ${className}`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fillPercentage =
          Math.min(
            1,
            Math.max(0, value - star + 1)
          ) * 100;

        return (
          <span
            key={star}
            aria-hidden="true"
            className="relative inline-flex shrink-0"
            style={{
              width: size,
              height: size,
            }}
          >
            <Star
              size={size}
              strokeWidth={1.5}
              className="fill-[#E5E7EB] text-[#D1D5DB]"
            />

            <span
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{
                width: `${fillPercentage}%`,
              }}
            >
              <Star
                size={size}
                strokeWidth={1.5}
                className="max-w-none fill-[#C69B45] text-[#C69B45]"
              />
            </span>
          </span>
        );
      })}
    </span>
  );
}
