import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getShippingQuote,
} from "../services/shippingApi";

export default function useShippingQuote(
  addressId,
  cartRevision = ""
) {
  const [result, setResult] =
    useState(null);

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const [expired, setExpired] =
    useState(false);

  const requestKey = JSON.stringify([
    addressId,
    cartRevision,
    refreshVersion,
  ]);

  const currentResult =
    result?.key === requestKey
      ? result
      : null;

  const quote =
    currentResult?.quote || null;

  const error =
    currentResult?.error || "";

  const errorCode =
    currentResult?.errorCode || "";

  const issues =
    currentResult?.issues || [];

  const loading =
    Boolean(addressId) &&
    currentResult === null;

  const refresh = useCallback(() => {
    setRefreshVersion(
      (previous) => previous + 1
    );
  }, []);

  // LOAD SHIPPING QUOTE

  useEffect(() => {
    if (!addressId) {
      return;
    }

    const controller =
      new AbortController();

    async function loadQuote() {
      try {
        const response =
          await getShippingQuote(
            addressId,
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        setExpired(false);

        setResult({
          key: requestKey,

          quote: response.quote,

          error: "",

          errorCode: "",

          issues: [],
        });
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        setResult({
          key: requestKey,

          quote: null,

          error:
            requestError.response?.data
              ?.message ||
            "Unable to calculate shipping. Please try again.",

          errorCode:
            requestError.response?.data
              ?.code || "REQUEST_FAILED",

          issues:
            requestError.response?.data
              ?.issues || [],
        });
      }
    }

    loadQuote();

    return () => {
      controller.abort();
    };
  }, [addressId, requestKey]);

  // QUOTE EXPIRATION

  useEffect(() => {
    if (!quote?.shipping?.expiresAt) {
      return;
    }

    const expiresAt = new Date(
      quote.shipping.expiresAt
    ).getTime();

    const remainingTime =
      expiresAt - Date.now();

    const timeout = window.setTimeout(
      () => setExpired(true),

      Math.max(0, remainingTime)
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [quote]);

  // REFRESH WHEN CUSTOMER RETURNS TO TAB

  useEffect(() => {
    if (!addressId) {
      return;
    }

    function handleVisibilityChange() {
      if (
        document.visibilityState ===
        "visible"
      ) {
        refresh();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [addressId, refresh]);

  const isExpired =
    Boolean(quote) &&
    (
      expired ||
      Date.now() >=
        new Date(
          quote.shipping.expiresAt
        ).getTime()
    );

  const canContinue =
    Boolean(quote) &&
    quote.shipping.available &&
    !loading &&
    !error &&
    !isExpired;

  return {
    quote,
    loading,
    error,
    errorCode,
    issues,
    isExpired,
    canContinue,
    refresh,
  };
}