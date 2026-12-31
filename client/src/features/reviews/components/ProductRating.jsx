import { Star } from "lucide-react";

export default function ProductRating({
  averageRating = 0,
  reviewCount = 0,
  size = 15,
  showValue = true,
  showCount = true,
  className = "",
}) {
  const rawRating = Number(averageRating);

  const rating = Number.isFinite(rawRating)
    ? Math.min(5, Math.max(0, rawRating))
    : 0;

  const rawCount = Number(reviewCount);

  const count =
    Number.isSafeInteger(rawCount) &&
    rawCount > 0
      ? rawCount
      : 0;

  const displayedRating =
    count > 0 ? rating : 0;

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${className}`}
    >
      <div
        role="img"
        aria-label={
          count > 0
            ? `${displayedRating.toFixed(1)} out of 5 stars`
            : "Not rated yet"
        }
        className="flex items-center gap-0.5"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = Math.max(
            0,
            Math.min(
              1,
              displayedRating - (star - 1)
            )
          );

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
                className="fill-[#E5E7E2] text-[#D1D5CE]"
              />

              <span
                className="absolute left-0 top-0 h-full overflow-hidden"
                style={{
                  width: `${fill * 100}%`,
                }}
              >
                <Star
                  size={size}
                  className="max-w-none fill-[#C69B45] text-[#C69B45]"
                />
              </span>
            </span>
          );
        })}
      </div>

      {count > 0 ? (
        <>
          {showValue && (
            <span className="text-xs font-semibold text-[#1D392F]">
              {displayedRating.toFixed(1)}
            </span>
          )}

          {showCount && (
            <span className="text-xs text-[#737D76]">
              ({count.toLocaleString("en-LK")})
            </span>
          )}
        </>
      ) : (
        <span className="text-xs text-[#737D76]">
          No reviews yet
        </span>
      )}
    </div>
  );
}
