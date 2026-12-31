import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";

import toast from "react-hot-toast";

import useAuth from "../../auth/hooks/useAuth";

import {
  validateReviewForm,
} from "../../reviews/hooks/useCustomerReviews";

import {
  getOrderReviewEligibility,
  createReview,
  updateReview,
  deleteReview,
  getReviewError,
} from "../../reviews/services/reviewApi";

const REVIEW_CHANGED_EVENT =
  "velora:review-changed";

const REVIEW_SYNC_CHANNEL =
  "velora-review-sync";

function notifyReviewChanged(productId) {
  window.dispatchEvent(
    new CustomEvent(REVIEW_CHANGED_EVENT, {
      detail: { productId },
    })
  );

  if (
    typeof BroadcastChannel !== "undefined"
  ) {
    try {
      const channel = new BroadcastChannel(
        REVIEW_SYNC_CHANNEL
      );

      channel.postMessage({
        productId,
      });

      channel.close();
    } catch {
      // Cross-tab synchronization is optional.
    }
  }
}

export default function useOrderReviews(
  orderId,
  orderStatus
) {
  const {
    user,
    clearSession,
  } = useAuth();

  const customerId =
    user?.id || user?._id || "";

  const enabled =
    Boolean(customerId && orderId) &&
    user?.role === "customer" &&
    orderStatus === "delivered";

  const key = enabled
    ? `${customerId}:${orderId}`
    : "";

  const [state, setState] = useState({
    key: null,
    data: null,
    loading: false,
    refreshing: false,
    error: null,
  });

  const [mutation, setMutation] = useState({
    key: null,
    productId: null,
    action: null,
    error: null,
  });

  const scopeRef = useRef(null);

  const lockRef = useRef(null);

  const refreshRef = useRef(null);

  // LOAD ORDER REVIEW ELIGIBILITY

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const scope = {
      key,
      active: true,
      requestNumber: 0,
      controller: null,
      data: null,
    };

    scopeRef.current = scope;

    function isCurrent() {
      return (
        scope.active &&
        scopeRef.current === scope
      );
    }

    async function loadReviews() {
      if (!isCurrent()) return;

      const requestNumber =
        ++scope.requestNumber;

      scope.controller?.abort();

      const controller =
        new AbortController();

      scope.controller = controller;

      setState({
        key,
        data: scope.data,
        loading: !scope.data,
        refreshing: Boolean(scope.data),
        error: null,
      });

      try {
        const response =
          await getOrderReviewEligibility(
            orderId,
            controller.signal
          );

        if (
          !isCurrent() ||
          requestNumber !== scope.requestNumber
        ) {
          return;
        }

        if (
          response?.success !== true ||
          !Array.isArray(
            response.eligibility?.items
          )
        ) {
          throw new Error(
            "Invalid review eligibility response."
          );
        }

        scope.data = response.eligibility;

        setState({
          key,
          data: scope.data,
          loading: false,
          refreshing: false,
          error: null,
        });
      } catch (error) {
        if (
          !isCurrent() ||
          controller.signal.aborted ||
          requestNumber !== scope.requestNumber
        ) {
          return;
        }

        const details =
          getReviewError(error);

        if (
          [401, 403, 404].includes(
            details.status
          )
        ) {
          scope.data = null;
        }

        setState({
          key,
          data: scope.data,
          loading: false,
          refreshing: false,
          error: details,
        });

        if (details.status === 401) {
          clearSession?.();
        }
      }
    }

    refreshRef.current = loadReviews;

    loadReviews();

    // Refresh when returning to the page.

    function handleVisibility() {
      if (
        document.visibilityState === "visible"
      ) {
        loadReviews();
      }
    }

    function handleReviewChanged() {
      loadReviews();
    }

    window.addEventListener(
      "online",
      loadReviews
    );

    window.addEventListener(
      REVIEW_CHANGED_EVENT,
      handleReviewChanged
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    let channel;

    if (
      typeof BroadcastChannel !== "undefined"
    ) {
      try {
        channel = new BroadcastChannel(
          REVIEW_SYNC_CHANNEL
        );

        channel.onmessage =
          handleReviewChanged;
      } catch {
        channel = null;
      }
    }

    return () => {
      scope.active = false;

      scope.controller?.abort();

      window.removeEventListener(
        "online",
        loadReviews
      );

      window.removeEventListener(
        REVIEW_CHANGED_EVENT,
        handleReviewChanged
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

      channel?.close();

      if (scopeRef.current === scope) {
        scopeRef.current = null;

        refreshRef.current = null;
      }
    };
  }, [
    enabled,
    key,
    orderId,
    clearSession,
  ]);

  // CURRENT STATE

  const validState = state.key === key;

  const data =
    enabled && validState
      ? state.data
      : null;

  const items = useMemo(
    () => data?.items || [],
    [data]
  );

  const reviewsByProduct = useMemo(
    () =>
      Object.fromEntries(
        items.map((item) => [
          String(item.productId),
          item,
        ])
      ),
    [items]
  );

  const loading =
    enabled &&
    (!validState || state.loading);

  const refreshing =
    enabled &&
    validState &&
    state.refreshing;

  const error =
    enabled && validState
      ? state.error
      : null;

  const busy =
    enabled &&
    mutation.key === key &&
    Boolean(mutation.action);

  const mutationError =
    enabled &&
    mutation.key === key
      ? mutation.error
      : null;

  const refreshReviews = useCallback(
    () => refreshRef.current?.(),
    []
  );

  const clearMutationError = useCallback(
    () => {
      setMutation((previous) => ({
        ...previous,
        error: null,
      }));
    },
    []
  );

  // SHARED REVIEW MUTATION

  const runMutation = useCallback(
    async (productId, action, request) => {
      const scope = scopeRef.current;

      if (
        !enabled ||
        !scope?.active ||
        scope.key !== key ||
        lockRef.current
      ) {
        return false;
      }

      const operation = {
        scope,
        productId,
        action,
      };

      lockRef.current = operation;

      setMutation({
        key,
        productId,
        action,
        error: null,
      });

      const isCurrent = () =>
        scope.active &&
        scopeRef.current === scope;

      try {
        const response = await request();

        if (response?.success !== true) {
          throw new Error(
            "Unable to confirm review operation."
          );
        }

        // Notify other mounted review views,
        // even if the originating page changed.

        notifyReviewChanged(productId);

        if (!isCurrent()) {
          return false;
        }

        await refreshReviews();

        if (!isCurrent()) {
          return false;
        }

        const messages = {
          create: "Review submitted successfully.",
          update: "Review updated successfully.",
          delete: "Review deleted successfully.",
        };

        toast.success(messages[action]);

        return true;
      } catch (error) {
        if (!isCurrent()) {
          return false;
        }

        const details =
          getReviewError(error);

        setMutation({
          key,
          productId,
          action,
          error: details,
        });

        toast.error(details.message);

        if (details.status === 401) {
          clearSession?.();
        }

        if (
          [403, 404, 409].includes(
            details.status
          ) ||
          details.uncertain
        ) {
          await refreshReviews();
        }

        return false;
      } finally {
        if (lockRef.current === operation) {
          lockRef.current = null;
        }

        if (isCurrent()) {
          setMutation((previous) => ({
            ...previous,
            action: null,
          }));
        }
      }
    },
    [
      enabled,
      key,
      refreshReviews,
      clearSession,
    ]
  );

  // CREATE REVIEW

  const submitReview = useCallback(
    async (productId, values) => {
      const item =
        reviewsByProduct[productId];

      if (
        loading ||
        refreshing ||
        error ||
        !item?.eligible ||
        item.existingReview ||
        Object.keys(
          validateReviewForm(values)
        ).length
      ) {
        return false;
      }

      return runMutation(
        productId,
        "create",

        () =>
          createReview({
            productId,

            orderId,

            rating: Number(values.rating),

            title: values.title.trim(),

            comment: values.comment.trim(),
          })
      );
    },
    [
      reviewsByProduct,
      orderId,
      loading,
      refreshing,
      error,
      runMutation,
    ]
  );

  // EDIT REVIEW

  const editReview = useCallback(
    async (productId, reviewId, values) => {
      const review =
        reviewsByProduct[productId]
          ?.existingReview;

      if (
        loading ||
        refreshing ||
        error ||
        !review ||
        review._id !== reviewId ||
        Object.keys(
          validateReviewForm(values)
        ).length
      ) {
        return false;
      }

      return runMutation(
        productId,
        "update",

        () =>
          updateReview(reviewId, {
            rating: Number(values.rating),

            title: values.title.trim(),

            comment: values.comment.trim(),
          })
      );
    },
    [
      reviewsByProduct,
      loading,
      refreshing,
      error,
      runMutation,
    ]
  );

  // DELETE REVIEW

  const removeReview = useCallback(
    async (productId, reviewId) => {
      const review =
        reviewsByProduct[productId]
          ?.existingReview;

      if (
        loading ||
        refreshing ||
        error ||
        !review ||
        review._id !== reviewId
      ) {
        return false;
      }

      return runMutation(
        productId,
        "delete",
        () => deleteReview(reviewId)
      );
    },
    [
      reviewsByProduct,
      loading,
      refreshing,
      error,
      runMutation,
    ]
  );

  return {
    enabled,

    items,

    reviewsByProduct,

    eligibleCount:
      data?.eligibleCount || 0,

    reviewedCount:
      data?.reviewedCount || 0,

    totalProducts:
      data?.totalProducts || 0,

    loading,

    refreshing,

    error,

    busy,

    busyProductId:
      busy ? mutation.productId : null,

    busyAction:
      busy ? mutation.action : null,

    mutationError,

    submitReview,

    editReview,

    removeReview,

    refreshReviews,

    clearMutationError,
  };
}