import {
  useCallback,
  useEffect,
  useState,
} from "react";

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    "Unable to load data."
  );
}

export default function useApiQuery(queryFn) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestVersion, setRequestVersion] =
    useState(0);

  const refetch = useCallback(() => {
    setRequestVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const result = await queryFn(
          controller.signal
        );

        if (active) setData(result);
      } catch (requestError) {
        if (active && !controller.signal.aborted) {
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
      controller.abort();
    };
  }, [queryFn, requestVersion]);

  return { data, loading, error, refetch };
}
