import {
  useState,
  useEffect,
} from "react";

export default function useAnalytics(fetcher) {
  const [period, setPeriod] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const response = await fetcher(
          period,
          controller.signal
        );

        if (!active) return;

        setData(response);
      } catch (error) {
        if (
          !active ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        setError(
          error.response?.data?.message ||
            error.message ||
            "Unable to load analytics."
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetcher, period, version]);

  function refresh() {
    setVersion((value) => value + 1);
  }

  return {
    period,
    setPeriod,
    data,
    loading,
    error,
    refresh,
  };
}