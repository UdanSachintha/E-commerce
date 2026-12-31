import {
  useCallback,
  useEffect,
  useState,
} from "react";

import toast from "react-hot-toast";

const initialPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
};

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    error.message ||
    fallback
  );
}

export default function useAdminManagement(
  fetchItems,
  fetchStats,
  resource
) {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [pagination, setPagination] =
    useState(initialPagination);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const refresh = useCallback(() => {
    setRefreshVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadItems() {
      setLoading(true);
      setError("");

      try {
        const response = await fetchItems(
          { page, limit: 10, search, status },
          controller.signal
        );
        const records = response?.[resource];

        if (!Array.isArray(records)) {
          throw new Error(
            `Invalid ${resource} response.`
          );
        }

        if (active) {
          setItems(records);
          setPagination(
            response.pagination || {
              ...initialPagination,
              page,
              total: records.length,
            }
          );
        }
      } catch (requestError) {
        if (active && !controller.signal.aborted) {
          setError(
            getErrorMessage(
              requestError,
              `Unable to load ${resource}.`
            )
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadItems();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    fetchItems,
    page,
    refreshVersion,
    resource,
    search,
    status,
  ]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadStats() {
      try {
        const response = await fetchStats(
          controller.signal
        );

        if (
          !response?.stats ||
          typeof response.stats !== "object"
        ) {
          throw new Error("Invalid statistics response.");
        }

        if (active) setStats(response.stats);
      } catch (requestError) {
        if (active && !controller.signal.aborted) {
          toast.error(
            getErrorMessage(
              requestError,
              "Unable to load management statistics."
            )
          );
        }
      }
    }

    loadStats();

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchStats, refreshVersion]);

  const execute = useCallback(async (action) => {
    setBusy(true);

    try {
      await action();
      refresh();
      return true;
    } catch (actionError) {
      toast.error(
        getErrorMessage(
          actionError,
          "Unable to complete this action."
        )
      );
      return false;
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  function changeSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function changeStatus(value) {
    setStatus(value);
    setPage(1);
  }

  return {
    items,
    stats,
    pagination,
    page,
    setPage,
    search,
    setSearch: changeSearch,
    status,
    setStatus: changeStatus,
    loading,
    error,
    busy,
    execute,
    refresh,
  };
}
