import {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  getPublicProductReviews,
  getProductRatingSummary,
  getReviewError,
} from "../services/reviewApi";

export const REVIEW_SORT_OPTIONS = [
  {
    value: "newest",
    label: "Most recent",
  },
  {
    value: "oldest",
    label: "Oldest",
  },
  {
    value: "highest-rating",
    label: "Highest rating",
  },
  {
    value: "lowest-rating",
    label: "Lowest rating",
  },
];

export const REVIEWS_PER_PAGE = 5;

const DEFAULT_FILTERS = {
  rating: "all",
  sort: "newest",
  page: 1,
};

const EMPTY_PAGINATION = {
  page: 1,
  limit: REVIEWS_PER_PAGE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

function isCancelled(error, signal) {
  return (
    signal.aborted ||
    error?.code === "ERR_CANCELED" ||
    error?.name === "AbortError" ||
    error?.name === "CanceledError"
  );
}

export default function useProductReviews(productId) {
  const id = productId ? String(productId) : "";

  const [filterState, setFilterState] = useState({
    productId: id,
    ...DEFAULT_FILTERS,
  });

  const filters =
    filterState.productId === id
      ? filterState
      : {
          productId: id,
          ...DEFAULT_FILTERS,
        };

  const { rating, sort, page } = filters;

  const [summaryState, setSummaryState] = useState({
    productId: null,
    summary: null,
    loading: true,
    error: null,
  });

  const [reviewState, setReviewState] = useState({
    requestKey: null,
    reviews: [],
    pagination: EMPTY_PAGINATION,
    loading: true,
    error: null,
  });

  const [summaryVersion, setSummaryVersion] = useState(0);

  const [reviewVersion, setReviewVersion] = useState(0);

  const requestKey = `${id}:${rating}:${sort}:${page}`;

  // ---------------------------------------------
  // LOAD RATING SUMMARY
  // ---------------------------------------------

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    let active = true;

    setSummaryState({
      productId: id,
      summary: null,
      loading: true,
      error: null,
    });

    async function loadSummary() {
      try {
        const response =
          await getProductRatingSummary(
            id,
            controller.signal
          );

        if (!response.success || !response.summary) {
          throw new Error("Invalid rating summary response.");
        }

        if (!active) return;

        setSummaryState({
          productId: id,
          summary: response.summary,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (
          !active ||
          isCancelled(error, controller.signal)
        ) {
          return;
        }

        setSummaryState({
          productId: id,
          summary: null,
          loading: false,
          error: getReviewError(error),
        });
      }
    }

    loadSummary();

    return () => {
      active = false;
      controller.abort();
    };
  }, [id, summaryVersion]);

  // ---------------------------------------------
  // LOAD FILTERED AND PAGINATED REVIEWS
  // ---------------------------------------------

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    let active = true;

    setReviewState({
      requestKey,
      reviews: [],
      pagination: EMPTY_PAGINATION,
      loading: true,
      error: null,
    });

    async function loadReviews() {
      try {
        const params = {
          page,
          limit: REVIEWS_PER_PAGE,
          sort,
        };

        if (rating !== "all") {
          params.rating = Number(rating);
        }

        const response =
          await getPublicProductReviews(
            id,
            params,
            controller.signal
          );

        if (
          !response.success ||
          !Array.isArray(response.reviews) ||
          !response.pagination
        ) {
          throw new Error("Invalid review list response.");
        }

        if (!active) return;

        const totalPages = Math.max(
          1,
          response.pagination.totalPages
        );

        // Correct the current page if reviews were
        // deleted or removed through moderation.

        if (page > totalPages) {
          setFilterState((previous) => {
            const current =
              previous.productId === id
                ? previous
                : {
                    productId: id,
                    ...DEFAULT_FILTERS,
                  };

            return {
              ...current,
              page: totalPages,
            };
          });

          return;
        }

        setReviewState({
          requestKey,
          reviews: response.reviews,
          pagination: response.pagination,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (
          !active ||
          isCancelled(error, controller.signal)
        ) {
          return;
        }

        setReviewState({
          requestKey,
          reviews: [],
          pagination: EMPTY_PAGINATION,
          loading: false,
          error: getReviewError(error),
        });
      }
    }

    loadReviews();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    id,
    rating,
    sort,
    page,
    requestKey,
    reviewVersion,
  ]);

  // ---------------------------------------------
  // FILTER MANAGEMENT
  // ---------------------------------------------

  const updateFilters = useCallback(
    (changes) => {
      setFilterState((previous) => {
        const current =
          previous.productId === id
            ? previous
            : {
                productId: id,
                ...DEFAULT_FILTERS,
              };

        return {
          ...current,
          ...changes,
        };
      });
    },
    [id]
  );

  const setRating = useCallback(
    (value) => {
      const nextRating = String(value);

      if (
        !["all", "1", "2", "3", "4", "5"].includes(
          nextRating
        )
      ) {
        return;
      }

      updateFilters({
        rating: nextRating,
        page: 1,
      });
    },
    [updateFilters]
  );

  const setSort = useCallback(
    (value) => {
      const valid = REVIEW_SORT_OPTIONS.some(
        (option) => option.value === value
      );

      if (!valid) return;

      updateFilters({
        sort: value,
        page: 1,
      });
    },
    [updateFilters]
  );

  const setPage = useCallback(
    (value) => {
      const nextPage = Number(value);

      if (
        !Number.isInteger(nextPage) ||
        nextPage < 1 ||
        nextPage > 10000
      ) {
        return;
      }

      updateFilters({
        page: nextPage,
      });
    },
    [updateFilters]
  );

  const resetFilters = useCallback(() => {
    updateFilters(DEFAULT_FILTERS);
  }, [updateFilters]);

  // ---------------------------------------------
  // REFRESH
  // ---------------------------------------------

  const refreshSummary = useCallback(() => {
    setSummaryVersion((value) => value + 1);
  }, []);

  const refreshReviews = useCallback(() => {
    setReviewVersion((value) => value + 1);
  }, []);

  const refreshAll = useCallback(() => {
    refreshSummary();
    refreshReviews();
  }, [refreshSummary, refreshReviews]);

  // Refresh when the customer reconnects.

  useEffect(() => {
    if (!id) return;

    window.addEventListener("online", refreshAll);

    return () => {
      window.removeEventListener("online", refreshAll);
    };
  }, [id, refreshAll]);

  // ---------------------------------------------
  // PREVENT STALE PRODUCT DATA
  // ---------------------------------------------

  const validSummary =
    summaryState.productId === id;

  const validReviews =
    reviewState.requestKey === requestKey;

  return {
    summary: validSummary
      ? summaryState.summary
      : null,

    summaryLoading:
      Boolean(id) &&
      (!validSummary || summaryState.loading),

    summaryError: validSummary
      ? summaryState.error
      : null,

    reviews: validReviews
      ? reviewState.reviews
      : [],

    pagination: validReviews
      ? reviewState.pagination
      : EMPTY_PAGINATION,

    loading:
      Boolean(id) &&
      (!validReviews || reviewState.loading),

    error: validReviews
      ? reviewState.error
      : null,

    filters: {
      rating,
      sort,
      page,
    },

    hasFilters:
      rating !== "all" ||
      sort !== "newest",

    setRating,
    setSort,
    setPage,
    resetFilters,

    refreshSummary,
    refreshReviews,
    refreshAll,
  };
}