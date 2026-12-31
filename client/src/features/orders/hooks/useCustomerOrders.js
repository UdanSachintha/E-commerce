import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import { useSearchParams } from "react-router-dom";

import useAuth from "../../auth/hooks/useAuth";

import {
  getCustomerOrders,
  getCustomerOrderSummary,
} from "../services/orderApi";

export const ORDER_STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "returned", label: "Returned" },
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "pending", label: "Payment pending" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "failed", label: "Failed" },
  {
    value: "partially-refunded",
    label: "Partially refunded",
  },
  { value: "refunded", label: "Refunded" },
];

export const ORDER_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount-high", label: "Highest amount" },
  { value: "amount-low", label: "Lowest amount" },
];

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const DEFAULT_FILTERS = {
  search: "",
  status: "all",
  paymentStatus: "all",
  sort: "newest",
  page: 1,
  limit: 10,
};

const EMPTY_PAGINATION = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

function readOption(value, options, fallback) {
  return options.some(
    (option) => option.value === value
  )
    ? value
    : fallback;
}

function readPositiveInteger(value, fallback) {
  if (!value || !/^\d+$/.test(value)) {
    return fallback;
  }

  const number = Number(value);

  return Number.isSafeInteger(number) &&
    number > 0
    ? number
    : fallback;
}

function readFilters(searchParams) {
  const page = readPositiveInteger(
    searchParams.get("page"),
    1
  );

  const limit = readPositiveInteger(
    searchParams.get("limit"),
    10
  );

  return {
    search: (
      searchParams.get("search") || ""
    ).trim().slice(0, 100),

    status: readOption(
      searchParams.get("status"),
      ORDER_STATUS_OPTIONS,
      "all"
    ),

    paymentStatus: readOption(
      searchParams.get("paymentStatus"),
      PAYMENT_STATUS_OPTIONS,
      "all"
    ),

    sort: readOption(
      searchParams.get("sort"),
      ORDER_SORT_OPTIONS,
      "newest"
    ),

    page: Math.min(page, 10000),

    limit: PAGE_SIZE_OPTIONS.includes(limit)
      ? limit
      : 10,
  };
}

function getErrorMessage(error) {
  if (!error.response) {
    return "Unable to connect to the server. Please check your internet connection.";
  }

  if (error.response.status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  if (error.response.status === 403) {
    return "You do not have permission to access these orders.";
  }

  if (error.response.status >= 500) {
    return "Something went wrong while loading your orders. Please try again.";
  }

  return (
    error.response.data?.message ||
    "Unable to load your orders."
  );
}

export default function useCustomerOrders() {
  const { user, clearSession } = useAuth();

  const customerId = user?.id || user?._id || null;

  const [searchParams, setSearchParams] =
    useSearchParams();

  const queryString = searchParams.toString();

  const filters = useMemo(
    () => readFilters(
      new URLSearchParams(queryString)
    ),
    [queryString]
  );

  const [searchInput, setSearchInput] =
    useState(filters.search);

  const [orderState, setOrderState] =
    useState({
      owner: null,
      query: null,
      orders: [],
      pagination: EMPTY_PAGINATION,
      loading: true,
      error: "",
    });

  const [summaryState, setSummaryState] =
    useState({
      owner: null,
      summary: null,
      loading: true,
      error: "",
    });

  const [orderVersion, setOrderVersion] =
    useState(0);

  const [summaryVersion, setSummaryVersion] =
    useState(0);

  // Update URL filters.

  const updateFilters = useCallback(
    (changes, options = {}) => {
      setSearchParams(
        (previousParams) => {
          const current =
            readFilters(previousParams);

          const next = {
            ...current,
            ...changes,
          };

          if (
            options.resetPage !== false &&
            !Object.hasOwn(changes, "page")
          ) {
            next.page = 1;
          }

          const params = new URLSearchParams();

          Object.entries(next).forEach(
            ([key, value]) => {
              if (
                value !== DEFAULT_FILTERS[key]
              ) {
                params.set(key, String(value));
              }
            }
          );

          return params;
        },
        {
          replace: options.replace ?? false,
        }
      );
    },
    [setSearchParams]
  );

  // Synchronize search input when URL changes.

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  // Debounce search requests.

  useEffect(() => {
    const normalizedSearch =
      searchInput.trim().slice(0, 100);

    if (
      normalizedSearch === filters.search
    ) {
      return;
    }

    const timeout = setTimeout(() => {
      updateFilters(
        {
          search: normalizedSearch,
        },
        {
          replace: true,
        }
      );
    }, 400);

    return () => clearTimeout(timeout);
  }, [
    searchInput,
    filters.search,
    updateFilters,
  ]);

  // Retrieve customer orders.

  useEffect(() => {
    if (!customerId) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    setOrderState({
      owner: customerId,
      query: queryString,
      orders: [],
      pagination: EMPTY_PAGINATION,
      loading: true,
      error: "",
    });

    async function loadOrders() {
      try {
        const response =
          await getCustomerOrders(
            filters,
            controller.signal
          );

        if (!active) {
          return;
        }

        const pagination =
          response.pagination;

        const lastPage = Math.max(
          1,
          pagination.totalPages
        );

        // Recover when the requested page
        // no longer exists.

        if (filters.page > lastPage) {
          updateFilters(
            {
              page: lastPage,
            },
            {
              resetPage: false,
              replace: true,
            }
          );

          return;
        }

        setOrderState({
          owner: customerId,
          query: queryString,
          orders: response.orders || [],
          pagination,
          loading: false,
          error: "",
        });
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        setOrderState({
          owner: customerId,
          query: queryString,
          orders: [],
          pagination: EMPTY_PAGINATION,
          loading: false,
          error: getErrorMessage(error),
        });

        if (error.response?.status === 401) {
          clearSession?.();
        }
      }
    }

    loadOrders();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    customerId,
    filters,
    queryString,
    orderVersion,
    updateFilters,
    clearSession,
  ]);

  // Retrieve customer order summary.
  // Summary does not change with list filters.

  useEffect(() => {
    if (!customerId) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    setSummaryState({
      owner: customerId,
      summary: null,
      loading: true,
      error: "",
    });

    async function loadSummary() {
      try {
        const response =
          await getCustomerOrderSummary(
            controller.signal
          );

        if (!active) {
          return;
        }

        setSummaryState({
          owner: customerId,
          summary: response.summary,
          loading: false,
          error: "",
        });
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        setSummaryState({
          owner: customerId,
          summary: null,
          loading: false,
          error: getErrorMessage(error),
        });

        if (error.response?.status === 401) {
          clearSession?.();
        }
      }
    }

    loadSummary();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    customerId,
    summaryVersion,
    clearSession,
  ]);

  const refreshOrders = useCallback(() => {
    setOrderVersion((previous) => previous + 1);
  }, []);

  const refreshSummary = useCallback(() => {
    setSummaryVersion((previous) => previous + 1);
  }, []);

  const refreshAll = useCallback(() => {
    refreshOrders();
    refreshSummary();
  }, [refreshOrders, refreshSummary]);

  // Refresh when returning to the browser tab.

  useEffect(() => {
    if (!customerId) {
      return;
    }

    function handleVisibilityChange() {
      if (
        document.visibilityState === "visible"
      ) {
        refreshAll();
      }
    }

    window.addEventListener(
      "online",
      refreshAll
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener(
        "online",
        refreshAll
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [customerId, refreshAll]);

  const setStatus = useCallback(
    (status) => updateFilters({ status }),
    [updateFilters]
  );

  const setPaymentStatus = useCallback(
    (paymentStatus) =>
      updateFilters({ paymentStatus }),
    [updateFilters]
  );

  const setSort = useCallback(
    (sort) => updateFilters({ sort }),
    [updateFilters]
  );

  const setPage = useCallback(
    (page) => {
      if (
        !Number.isInteger(page) ||
        page < 1 ||
        page > 10000
      ) {
        return;
      }

      updateFilters(
        { page },
        { resetPage: false }
      );
    },
    [updateFilters]
  );

  const setLimit = useCallback(
    (limit) => {
      if (PAGE_SIZE_OPTIONS.includes(limit)) {
        updateFilters({ limit });
      }
    },
    [updateFilters]
  );

  const clearSearch = useCallback(() => {
    setSearchInput("");

    updateFilters({
      search: "",
    });
  }, [updateFilters]);

  const resetFilters = useCallback(() => {
    setSearchInput("");

    setSearchParams(
      new URLSearchParams()
    );
  }, [setSearchParams]);

  const hasFilters =
    filters.search !== "" ||
    filters.status !== "all" ||
    filters.paymentStatus !== "all";

  // Prevent another customer's previous
  // data from appearing during account changes.

  const validOrderState =
    Boolean(customerId) &&
    orderState.owner === customerId &&
    orderState.query === queryString;

  const validSummaryState =
    Boolean(customerId) &&
    summaryState.owner === customerId;

  return {
    orders: validOrderState
      ? orderState.orders
      : [],

    pagination: validOrderState
      ? orderState.pagination
      : EMPTY_PAGINATION,

    loading:
      !validOrderState ||
      orderState.loading,

    error: validOrderState
      ? orderState.error
      : "",

    summary: validSummaryState
      ? summaryState.summary
      : null,

    summaryLoading:
      !validSummaryState ||
      summaryState.loading,

    summaryError: validSummaryState
      ? summaryState.error
      : "",

    filters,
    searchInput,
    setSearchInput,
    hasFilters,
    setStatus,
    setPaymentStatus,
    setSort,
    setPage,
    setLimit,
    clearSearch,
    resetFilters,
    refreshOrders,
    refreshSummary,
    refreshAll,
  };
}