import {
  useState,
  useEffect,
  useCallback,
} from "react";

import useAuth from "../../auth/hooks/useAuth";

import {
  getCustomerOrderById,
  getOrderError,
} from "../services/orderApi";

export default function useOrderConfirmation(orderId) {
  const { user } = useAuth();

  const customerId = String(
    user?.id || user?._id || ""
  );

  const requestKey =
    `${customerId}:${orderId || ""}`;

  const [result, setResult] = useState({
    key: "",

    order: null,

    error: null,

    loading: true,
  });

  const [version, setVersion] =
    useState(0);

  const [online, setOnline] =
    useState(navigator.onLine);

  // ONLINE / OFFLINE DETECTION

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);

      setVersion((current) => current + 1);
    };

    const handleOffline = () => {
      setOnline(false);
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );
    };
  }, []);

  // FETCH ORDER FROM DATABASE

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    async function loadOrder() {
      if (!customerId) {
        setResult({
          key: requestKey,

          order: null,

          loading: false,

          error: {
            status: 401,

            message:
              "Please sign in to view your order.",
          },
        });

        return;
      }

      if (
        !orderId ||
        !/^[a-f\d]{24}$/i.test(orderId)
      ) {
        setResult({
          key: requestKey,

          order: null,

          loading: false,

          error: {
            status: 400,

            message:
              "The order reference is invalid.",
          },
        });

        return;
      }

      if (!online) {
        setResult({
          key: requestKey,

          order: null,

          loading: false,

          error: {
            status: 0,

            message:
              "You are offline. Reconnect to view your order.",
          },
        });

        return;
      }

      setResult({
        key: requestKey,

        order: null,

        error: null,

        loading: true,
      });

      try {
        const response =
          await getCustomerOrderById(
            orderId,

            controller.signal
          );

        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        if (
          !response.success ||
          !response.order ||
          String(response.order._id) !== orderId
        ) {
          throw new Error(
            "Invalid order response."
          );
        }

        setResult({
          key: requestKey,

          order: response.order,

          error: null,

          loading: false,
        });
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setResult({
          key: requestKey,

          order: null,

          error: getOrderError(error),

          loading: false,
        });
      }
    }

    loadOrder();

    return () => {
      active = false;

      controller.abort();
    };
  }, [
    customerId,
    orderId,
    requestKey,
    version,
    online,
  ]);

  // MANUAL REFRESH

  const refreshOrder = useCallback(() => {
    setVersion((current) => current + 1);
  }, []);

  // PREVENT DISPLAYING ANOTHER ORDER'S OLD DATA

  const currentResult =
    result.key === requestKey
      ? result
      : {
          order: null,

          error: null,

          loading: true,
        };

  return {
    order: currentResult.order,

    loading: currentResult.loading,

    error: currentResult.error,

    online,

    refreshOrder,
  };
}