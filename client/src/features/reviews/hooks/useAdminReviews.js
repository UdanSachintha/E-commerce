import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import toast from "react-hot-toast";

import useAuth from "../../auth/hooks/useAuth";

import {
  getAdminReviews,
  moderateAdminReview,
  bulkModerateAdminReviews,
} from "../services/reviewApi";

const DEFAULT_FILTERS = {
  page: 1,
  limit: 10,
  search: "",
  status: "all",
  rating: "all",
  sort: "newest",
};

const EMPTY_STATS = {
  totalReviews: 0,
  pendingReviews: 0,
  approvedReviews: 0,
  rejectedReviews: 0,
};

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    "Unable to complete the request."
  );
}

function publishModerationChange(productRatings) {
  for (const product of productRatings || []) {
    const detail = {
      productId: product.productId,
    };

    window.dispatchEvent(
      new CustomEvent(
        "velora:review-changed",
        { detail }
      )
    );

    if (
      typeof BroadcastChannel !== "undefined"
    ) {
      try {
        const channel = new BroadcastChannel(
          "velora-review-sync"
        );

        channel.postMessage(detail);

        channel.close();
      } catch {
        // Cross-tab synchronization is optional.
      }
    }
  }
}

export default function useAdminReviews() {
  const {
    user,
    clearSession,
  } = useAuth();

  const adminId =
    user?.role === "admin"
      ? user.id || user._id
      : null;

  const [filters, setFilters] =
    useState(DEFAULT_FILTERS);

  const [searchInput, setSearchInput] =
    useState("");

  const [selectedIds, setSelectedIds] =
    useState([]);

  const [state, setState] = useState({
    owner: null,
    reviews: [],
    stats: EMPTY_STATS,
    pagination: null,
    loading: true,
    error: null,
  });

  const [mutation, setMutation] =
    useState({
      owner: null,
      busy: false,
      error: null,
    });

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const requestVersion = useRef(0);

  const operationLock = useRef(null);

  const activeScope = useRef(null);

  // AUTHENTICATION SCOPE

  useEffect(() => {
    const scope = {
      adminId,
      active: true,
    };

    activeScope.current = scope;

    setSelectedIds([]);

    return () => {
      scope.active = false;

      requestVersion.current += 1;
    };
  }, [adminId]);

  // SEARCH DEBOUNCE

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((previous) => {
        const search = searchInput.trim();

        if (previous.search === search) {
          return previous;
        }

        return {
          ...previous,
          search,
          page: 1,
        };
      });
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // LOAD REVIEWS

  useEffect(() => {
    if (!adminId) return;

    const controller =
      new AbortController();

    const scope = activeScope.current;

    const version =
      ++requestVersion.current;

    const isCurrent = () =>
      !controller.signal.aborted &&
      scope?.active &&
      activeScope.current === scope &&
      requestVersion.current === version;

    setSelectedIds([]);

    setState((previous) => ({
      owner: adminId,

      reviews:
        previous.owner === adminId
          ? previous.reviews
          : [],

      stats:
        previous.owner === adminId
          ? previous.stats
          : EMPTY_STATS,

      pagination:
        previous.owner === adminId
          ? previous.pagination
          : null,

      loading: true,

      error: null,
    }));

    async function loadReviews() {
      try {
        const response = await getAdminReviews(
          filters,
          controller.signal
        );

        if (!isCurrent()) return;

        if (
          response.success !== true ||
          !Array.isArray(response.reviews)
        ) {
          throw new Error(
            "Invalid review response."
          );
        }

        const lastPage = Math.max(
          response.pagination.totalPages,
          1
        );

        if (filters.page > lastPage) {
          setFilters((previous) => ({
            ...previous,
            page: lastPage,
          }));

          return;
        }

        setState({
          owner: adminId,

          reviews: response.reviews,

          stats: response.stats,

          pagination: response.pagination,

          loading: false,

          error: null,
        });
      } catch (error) {
        if (!isCurrent()) return;

        setState((previous) => ({
          ...previous,

          loading: false,

          error: getErrorMessage(error),
        }));

        if (
          error.response?.status === 401
        ) {
          clearSession?.();
        }
      }
    }

    loadReviews();

    return () => controller.abort();
  }, [
    adminId,
    filters,
    refreshVersion,
    clearSession,
  ]);

  const refreshReviews = useCallback(() => {
    requestVersion.current += 1;

    setRefreshVersion(
      (previous) => previous + 1
    );
  }, []);

  // FILTER MANAGEMENT

  function setFilter(name, value) {
    setSelectedIds([]);

    setFilters((previous) => ({
      ...previous,

      [name]: value,

      page: name === "page"
        ? value
        : 1,
    }));
  }

  function resetFilters() {
    setSearchInput("");

    setSelectedIds([]);

    setFilters({
      ...DEFAULT_FILTERS,
    });
  }

  const validState =
    state.owner === adminId &&
    Boolean(adminId);

  const reviews =
    validState ? state.reviews : [];

  const loading =
    !validState || state.loading;

  const busy =
    mutation.owner === adminId &&
    mutation.busy;

  const allSelected =
    reviews.length > 0 &&
    reviews.every(
      (review) =>
        selectedIds.includes(review._id)
    );

  function toggleReview(reviewId) {
    if (busy || loading) return;

    if (
      !reviews.some(
        (review) => review._id === reviewId
      )
    ) {
      return;
    }

    setSelectedIds((previous) =>
      previous.includes(reviewId)
        ? previous.filter(
            (id) => id !== reviewId
          )
        : [...previous, reviewId]
    );
  }

  function toggleAllReviews() {
    if (busy || loading) return;

    setSelectedIds(
      allSelected
        ? []
        : reviews.map(
            (review) => review._id
          )
    );
  }

  // MODERATION

  const moderate = useCallback(
    async (reviewIds, status, reason = "") => {
      const scope = activeScope.current;

      if (
        !adminId ||
        !scope?.active ||
        scope.adminId !== adminId ||
        operationLock.current ||
        !reviewIds.length
      ) {
        return false;
      }

      const operation = {
        scope,
      };

      operationLock.current = operation;

      setMutation({
        owner: adminId,
        busy: true,
        error: null,
      });

      const isCurrent = () =>
        scope.active &&
        activeScope.current === scope;

      try {
        const data = {
          status,

          reason:
            status === "rejected"
              ? reason.trim()
              : "",
        };

        const response =
          reviewIds.length === 1
            ? await moderateAdminReview(
                reviewIds[0],
                data
              )
            : await bulkModerateAdminReviews({
                reviewIds,
                ...data,
              });

        if (response.success !== true) {
          throw new Error(
            "Unable to confirm moderation."
          );
        }

        publishModerationChange(
          response.productRatings
        );

        if (!isCurrent()) return false;

        setSelectedIds([]);

        setState((previous) => ({
          ...previous,
          loading: true,
        }));

        refreshReviews();

        toast.success(
          response.message ||
          "Reviews updated successfully."
        );

        return true;
      } catch (error) {
        if (!isCurrent()) return false;

        const message =
          getErrorMessage(error);

        setMutation({
          owner: adminId,
          busy: true,
          error: message,
        });

        toast.error(message);

        if (
          error.response?.status === 401
        ) {
          clearSession?.();
        } else {
          refreshReviews();
        }

        return false;
      } finally {
        if (
          operationLock.current === operation
        ) {
          operationLock.current = null;
        }

        if (isCurrent()) {
          setMutation((previous) => ({
            ...previous,
            busy: false,
          }));
        }
      }
    },

    [
      adminId,
      clearSession,
      refreshReviews,
    ]
  );

  function clearMutationError() {
    setMutation((previous) => ({
      ...previous,
      error: null,
    }));
  }

  return {
    reviews,

    stats:
      validState
        ? state.stats
        : EMPTY_STATS,

    pagination:
      validState
        ? state.pagination
        : null,

    loading,

    error:
      validState ? state.error : null,

    filters,

    searchInput,

    setSearchInput,

    setFilter,

    resetFilters,

    refreshReviews,

    selectedIds,

    allSelected,

    toggleReview,

    toggleAllReviews,

    clearSelection:
      () => setSelectedIds([]),

    busy,

    mutationError:
      mutation.owner === adminId
        ? mutation.error
        : null,

    clearMutationError,

    moderate,
  };
}

