import { useId } from "react";

import {
  Star,
  BadgeCheck,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
} from "lucide-react";

import {
  REVIEW_SORT_OPTIONS,
} from "../../hooks/useProductReviews";

import {
  CustomerReviewPanel,
} from "./ReviewFormModal";

const PANEL_CLASS =
  "rounded-2xl border border-[#DCDDD7] bg-white";

const BUTTON_CLASS =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-lg border border-[#DCDDD7] bg-white " +
  "px-4 py-2 text-sm font-medium text-[#1F483A] " +
  "transition hover:bg-[#E8EEE5] " +
  "disabled:cursor-not-allowed disabled:opacity-40";

const SELECT_CLASS =
  "w-full rounded-lg border border-[#DCDDD7] " +
  "bg-white px-3 py-2.5 text-sm text-[#1D392F] " +
  "outline-none focus:border-[#1F483A]";

// ---------------------------------------------
// FORMAT HELPERS
// ---------------------------------------------

function normalizeRating(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.min(5, Math.max(0, number));
}

function normalizeCount(value) {
  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(0, Math.floor(number))
    : 0;
}

function formatReviewDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(date);
}

// ---------------------------------------------
// REUSABLE STAR RATING
// ---------------------------------------------

export function StarRating({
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

// ---------------------------------------------
// COMPACT PRODUCT RATING
// ---------------------------------------------

export function ProductRating({
  summary,
  loading = false,
  error = null,
}) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading product rating"
        className="h-5 w-36 animate-pulse rounded bg-[#E8EEE5]"
      />
    );
  }

  if (error || !summary) {
    return (
      <a
        href="#customer-reviews"
        className="text-sm text-[#737D76] hover:text-[#1F483A]"
      >
        View customer reviews
      </a>
    );
  }

  const rating = normalizeRating(
    summary.averageRating
  );

  const count = normalizeCount(
    summary.totalReviews
  );

  return (
    <a
      href="#customer-reviews"
      className="inline-flex flex-wrap items-center gap-2 text-sm"
    >
      <StarRating
        rating={rating}
        size={17}
      />

      {count > 0 ? (
        <>
          <span className="font-semibold text-[#1D392F]">
            {rating.toFixed(1)}
          </span>

          <span className="text-[#737D76] hover:underline">
            ({count} {count === 1 ? "review" : "reviews"})
          </span>
        </>
      ) : (
        <span className="text-[#737D76]">
          No reviews yet
        </span>
      )}
    </a>
  );
}

// ---------------------------------------------
// SECTION ERROR STATE
// ---------------------------------------------

function ReviewError({
  error,
  onRetry,
}) {
  return (
    <div
      role="alert"
      className={`${PANEL_CLASS} flex flex-col items-center px-5 py-10 text-center`}
    >
      <AlertCircle
        size={30}
        className="mb-3 text-red-500"
      />

      <h3 className="font-semibold text-[#1D392F]">
        Unable to load reviews
      </h3>

      <p className="mt-2 max-w-md text-sm text-[#737D76]">
        {error?.message}
      </p>

      {error?.retryable && (
        <button
          type="button"
          onClick={onRetry}
          className={`${BUTTON_CLASS} mt-5`}
        >
          <RefreshCw size={16} />
          Try again
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------
// RATING SUMMARY SKELETON
// ---------------------------------------------

function RatingSummarySkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading rating summary"
      className={`${PANEL_CLASS} grid animate-pulse gap-8 p-6 md:grid-cols-2`}
    >
      <div className="flex flex-col items-center justify-center gap-4">
        <div className="h-12 w-24 rounded bg-[#E8EEE5]" />

        <div className="h-5 w-32 rounded bg-[#E8EEE5]" />

        <div className="h-4 w-40 rounded bg-[#E8EEE5]" />
      </div>

      <div className="space-y-4">
        {[5, 4, 3, 2, 1].map((rating) => (
          <div
            key={rating}
            className="h-3 rounded-full bg-[#E8EEE5]"
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------
// RATING DISTRIBUTION
// ---------------------------------------------

function RatingDistribution({
  summary,
  selectedRating,
  onSelectRating,
}) {
  const totalReviews = normalizeCount(
    summary.totalReviews
  );

  const distribution = Array.isArray(
    summary.ratingDistribution
  )
    ? summary.ratingDistribution
    : [];

  return (
    <div
      aria-label="Rating distribution"
      className="space-y-2"
    >
      {[5, 4, 3, 2, 1].map((rating) => {
        const entry = distribution.find(
          (item) => Number(item.rating) === rating
        );

        const count = normalizeCount(
          entry?.count
        );

        const percentage =
          totalReviews > 0
            ? Math.min(
                100,
                (count / totalReviews) * 100
              )
            : 0;

        const selected =
          selectedRating === String(rating);

        return (
          <button
            key={rating}
            type="button"
            disabled={totalReviews === 0}
            aria-pressed={selected}
            aria-label={`Filter by ${rating} stars, ${count} reviews`}
            onClick={() =>
              onSelectRating(
                selected ? "all" : String(rating)
              )
            }
            className={`grid w-full grid-cols-[38px_minmax(0,1fr)_35px_44px] items-center gap-2 rounded-lg px-2 py-2 text-left transition sm:gap-3 ${
              selected
                ? "bg-[#E8EEE5]"
                : "hover:bg-[#F8F7F4]"
            } disabled:cursor-default`}
          >
            <span className="flex items-center gap-1 text-sm font-medium text-[#1D392F]">
              {rating}

              <Star
                size={14}
                aria-hidden="true"
                className="fill-[#C69B45] text-[#C69B45]"
              />
            </span>

            <span className="h-2.5 overflow-hidden rounded-full bg-[#E8EEE5]">
              <span
                className="block h-full rounded-full bg-[#1F483A] transition-all duration-300"
                style={{
                  width: `${percentage}%`,
                }}
              />
            </span>

            <span className="text-right text-xs text-[#737D76]">
              {count}
            </span>

            <span className="text-right text-xs text-[#737D76]">
              {Math.round(percentage)}%
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------
// OVERALL RATING SUMMARY
// ---------------------------------------------

function RatingSummary({
  summary,
  selectedRating,
  onSelectRating,
}) {
  const averageRating = normalizeRating(
    summary.averageRating
  );

  const totalReviews = normalizeCount(
    summary.totalReviews
  );

  return (
    <div
      aria-label="Overall rating summary"
      className={`${PANEL_CLASS} grid gap-6 p-5 sm:p-7 md:grid-cols-[0.8fr_1.2fr] md:gap-10`}
    >
      <div className="flex flex-col items-center justify-center border-b border-[#DCDDD7] pb-6 text-center md:border-b-0 md:border-r md:pb-0 md:pr-6">
        <div className="flex items-baseline gap-2">
          <span
            data-testid="average-rating"
            className="text-5xl font-semibold tracking-tight text-[#1F483A]"
          >
            {averageRating.toFixed(1)}
          </span>

          <span className="text-xl text-[#737D76]">
            / 5
          </span>
        </div>

        <StarRating
          rating={averageRating}
          size={25}
          className="mt-4"
        />

        <p className="mt-3 text-sm text-[#737D76]">
          Based on {totalReviews}{" "}
          {totalReviews === 1 ? "review" : "reviews"}
        </p>

        {totalReviews > 0 && (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#E8EEE5] px-3 py-1.5 text-xs font-medium text-[#1F483A]">
            <BadgeCheck size={14} />
            Verified customer ratings
          </span>
        )}
      </div>

      <RatingDistribution
        summary={summary}
        selectedRating={selectedRating}
        onSelectRating={onSelectRating}
      />
    </div>
  );
}

// ---------------------------------------------
// REVIEW FILTERS
// ---------------------------------------------

function ReviewFilters({
  filters,
  total,
  hasFilters,
  onRatingChange,
  onSortChange,
  onReset,
}) {
  const ratingId = useId();

  const sortId = useId();

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h3 className="text-lg font-semibold text-[#1D392F]">
          {filters.rating === "all"
            ? "All reviews"
            : `${filters.rating}-star reviews`}

          <span className="ml-2 text-sm font-normal text-[#737D76]">
            ({total})
          </span>
        </h3>

        {hasFilters && (
          <button
            type="button"
            onClick={onReset}
            className="mt-1 text-sm font-medium text-[#1F483A] underline underline-offset-4"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-end">
        <div className="min-w-0 sm:w-40">
          <label
            htmlFor={ratingId}
            className="mb-1.5 flex items-center gap-1 text-xs font-medium text-[#737D76]"
          >
            <SlidersHorizontal size={13} />
            Filter by rating
          </label>

          <select
            id={ratingId}
            value={filters.rating}
            onChange={(event) =>
              onRatingChange(event.target.value)
            }
            className={SELECT_CLASS}
          >
            <option value="all">
              All ratings
            </option>

            {[5, 4, 3, 2, 1].map((rating) => (
              <option
                key={rating}
                value={rating}
              >
                {rating} {rating === 1 ? "star" : "stars"}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-0 sm:w-44">
          <label
            htmlFor={sortId}
            className="mb-1.5 block text-xs font-medium text-[#737D76]"
          >
            Sort by
          </label>

          <select
            id={sortId}
            value={filters.sort}
            onChange={(event) =>
              onSortChange(event.target.value)
            }
            className={SELECT_CLASS}
          >
            {REVIEW_SORT_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------
// CUSTOMER REVIEW CARD
// ---------------------------------------------

function ReviewCard({ review }) {
  const displayName =
    review.reviewer?.displayName?.trim() ||
    "Customer";

  const initial =
    Array.from(displayName)[0]?.toUpperCase() ||
    "C";

  return (
    <article
      className={`${PANEL_CLASS} p-4 sm:p-6`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8EEE5] text-lg font-semibold text-[#1F483A]"
          >
            {initial}
          </div>

          <div className="min-w-0">
            <p className="break-words font-semibold text-[#1D392F]">
              {displayName}
            </p>

            {review.isVerifiedPurchase && (
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#1F483A]">
                <BadgeCheck
                  size={14}
                  aria-hidden="true"
                />

                Verified purchase
              </span>
            )}
          </div>
        </div>

        <div className="text-xs text-[#737D76] sm:text-right">
          <time dateTime={review.createdAt}>
            {formatReviewDate(review.createdAt)}
          </time>

          {review.isEdited && (
            <p className="mt-1">
              Edited: {formatReviewDate(review.updatedAt)}
            </p>
          )}
        </div>
      </div>

      <StarRating
        rating={review.rating}
        size={17}
        className="mt-5"
      />

      {review.title && (
        <h4 className="mt-3 break-words font-semibold text-[#1D392F]">
          {review.title}
        </h4>
      )}

      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-[#737D76] [overflow-wrap:anywhere]">
        {review.comment}
      </p>
    </article>
  );
}

// ---------------------------------------------
// REVIEW LIST SKELETON
// ---------------------------------------------

function ReviewListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading customer reviews"
      className="space-y-4"
    >
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className={`${PANEL_CLASS} animate-pulse p-5`}
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-[#E8EEE5]" />

            <div className="space-y-2">
              <div className="h-4 w-28 rounded bg-[#E8EEE5]" />

              <div className="h-3 w-36 rounded bg-[#E8EEE5]" />
            </div>
          </div>

          <div className="mt-5 h-4 w-24 rounded bg-[#E8EEE5]" />

          <div className="mt-4 h-4 w-48 max-w-full rounded bg-[#E8EEE5]" />

          <div className="mt-3 space-y-2">
            <div className="h-3 w-full rounded bg-[#E8EEE5]" />

            <div className="h-3 w-3/4 rounded bg-[#E8EEE5]" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------
// EMPTY REVIEWS STATE
// ---------------------------------------------

function EmptyReviews({
  hasRatingFilter,
  onReset,
}) {
  return (
    <div
      className={`${PANEL_CLASS} flex flex-col items-center px-5 py-14 text-center`}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E8EEE5]">
        <MessageSquare
          size={28}
          className="text-[#1F483A]"
        />
      </div>

      <h3 className="mt-5 text-lg font-semibold text-[#1D392F]">
        {hasRatingFilter
          ? "No matching reviews"
          : "No customer reviews yet"}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-[#737D76]">
        {hasRatingFilter
          ? "There are no published reviews matching the selected rating."
          : "Customer reviews will appear here after they have been submitted and approved."}
      </p>

      {hasRatingFilter && (
        <button
          type="button"
          onClick={onReset}
          className={`${BUTTON_CLASS} mt-5`}
        >
          Show all reviews
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------
// PAGINATION HELPERS
// ---------------------------------------------

function getPageNumbers(current, total) {
  const pages = new Set([
    1,
    total,
    current - 1,
    current,
    current + 1,
  ]);

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const result = [];

  sorted.forEach((page, index) => {
    if (
      index > 0 &&
      page - sorted[index - 1] > 1
    ) {
      result.push(`ellipsis-${page}`);
    }

    result.push(page);
  });

  return result;
}

// ---------------------------------------------
// REVIEW PAGINATION
// ---------------------------------------------

function ReviewPagination({
  pagination,
  onPageChange,
}) {
  const {
    page,
    limit,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  if (total === 0) return null;

  const first = (page - 1) * limit + 1;

  const last = Math.min(
    page * limit,
    total
  );

  const pages = getPageNumbers(
    page,
    totalPages
  );

  return (
    <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
      <p className="text-sm text-[#737D76]">
        Showing {first}–{last} of {total} reviews
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Review pagination"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            aria-label="Previous review page"
            disabled={!hasPreviousPage}
            onClick={() => onPageChange(page - 1)}
            className={`${BUTTON_CLASS} h-9 w-9 p-0`}
          >
            <ChevronLeft size={17} />
          </button>

          {pages.map((value) =>
            typeof value === "string" ? (
              <span
                key={value}
                aria-hidden="true"
                className="px-1 text-[#737D76]"
              >
                ...
              </span>
            ) : (
              <button
                key={value}
                type="button"
                aria-label={`Review page ${value}`}
                aria-current={
                  value === page
                    ? "page"
                    : undefined
                }
                onClick={() => onPageChange(value)}
                className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-medium transition ${
                  value === page
                    ? "border-[#1F483A] bg-[#1F483A] text-white"
                    : "border-[#DCDDD7] bg-white text-[#1D392F] hover:bg-[#E8EEE5]"
                }`}
              >
                {value}
              </button>
            )
          )}

          <button
            type="button"
            aria-label="Next review page"
            disabled={!hasNextPage}
            onClick={() => onPageChange(page + 1)}
            className={`${BUTTON_CLASS} h-9 w-9 p-0`}
          >
            <ChevronRight size={17} />
          </button>
        </nav>
      )}
    </div>
  );
}

// ---------------------------------------------
// MAIN PRODUCT REVIEWS COMPONENT
// ---------------------------------------------

export default function ProductReviews({
  reviewState,
  customerReviewState,
  product,
  customerId,
}) {
  const {
    summary,
    summaryLoading,
    summaryError,

    reviews,
    pagination,
    loading,
    error,

    filters,
    hasFilters,

    setRating,
    setSort,
    setPage,
    resetFilters,

    refreshSummary,
    refreshReviews,
    refreshAll,
  } = reviewState;

  return (
    <section
      id="customer-reviews"
      aria-labelledby="customer-reviews-heading"
      className="scroll-mt-28 space-y-6"
    >
      {/* SECTION HEADING */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="customer-reviews-heading"
            className="text-2xl font-semibold tracking-tight text-[#1D392F] sm:text-3xl"
          >
            Customer Reviews
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#737D76]">
            Discover what our customers say about this product.
          </p>
        </div>

        <button
          type="button"
          aria-label="Refresh customer reviews"
          onClick={refreshAll}
          disabled={loading || summaryLoading}
          className={BUTTON_CLASS}
        >
          <RefreshCw
            size={15}
            className={
              loading || summaryLoading
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* RATING SUMMARY */}

      {summaryLoading ? (
        <RatingSummarySkeleton />
      ) : summaryError ? (
        <ReviewError
          error={summaryError}
          onRetry={refreshSummary}
        />
      ) : summary ? (
        <RatingSummary
          summary={summary}
          selectedRating={filters.rating}
          onSelectRating={setRating}
        />
      ) : null}

      {/* CUSTOMER REVIEW MANAGEMENT */}

{customerReviewState && product && (
  <CustomerReviewPanel
    key={`${customerId || "guest"}:${product._id}`}
    product={product}
    customerReviewState={customerReviewState}
  />
)}

      {/* REVIEW FILTERS */}

      <ReviewFilters
        filters={filters}
        total={
          loading
            ? filters.rating === "all"
              ? summary?.totalReviews ?? 0
              : 0
            : pagination.total
        }
        hasFilters={hasFilters}
        onRatingChange={setRating}
        onSortChange={setSort}
        onReset={resetFilters}
      />

      {/* REVIEW LIST */}

      <div aria-busy={loading}>
        {loading ? (
          <ReviewListSkeleton />
        ) : error ? (
          <ReviewError
            error={error}
            onRetry={refreshReviews}
          />
        ) : reviews.length === 0 ? (
          <EmptyReviews
            hasRatingFilter={
              filters.rating !== "all"
            }
            onReset={resetFilters}
          />
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard
                key={review._id}
                review={review}
              />
            ))}
          </div>
        )}
      </div>

      {/* PAGINATION */}

      {!loading && !error && (
        <ReviewPagination
          pagination={pagination}
          onPageChange={setPage}
        />
      )}
    </section>
  );
}