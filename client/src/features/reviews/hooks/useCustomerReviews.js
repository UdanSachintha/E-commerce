import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import toast from "react-hot-toast";

import useAuth from "../../auth/hooks/useAuth";

import {
  getReviewEligibility,
  createReview,
  updateReview,
  deleteReview,
  getReviewError,
} from "../services/reviewApi";

// VALIDATION CONSTANTS

export const REVIEW_LIMITS = {
  titleMax: 100,
  commentMin: 10,
  commentMax: 2000,
};

export const RATING_LABELS = {
  1: "Very poor",
  2: "Poor",
  3: "Average",
  4: "Good",
  5: "Excellent",
};

// REVIEW FORM VALIDATION

export function validateReviewForm(values) {
  const errors = {};

  const rating = Number(values.rating);

  const title = String(
    values.title ?? ""
  ).trim();

  const comment = String(
    values.comment ?? ""
  ).trim();

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    errors.rating =
      "Please select a rating between 1 and 5.";
  }

  if (title.length > REVIEW_LIMITS.titleMax) {
    errors.title =
      "Review title cannot exceed 100 characters.";
  }

  if (
    comment.length < REVIEW_LIMITS.commentMin
  ) {
    errors.comment =
      "Your review must contain at least 10 characters.";
  } else if (
    comment.length > REVIEW_LIMITS.commentMax
  ) {
    errors.comment =
      "Your review cannot exceed 2000 characters.";
  }

  return errors;
}

const INITIAL_STATE = {
  key: null,
  eligibility: null,
  loading: false,
  error: null,
};

export default function useCustomerReviews(
  productId,
  { onChanged } = {}
) {
  const {
    user,
    loading: authLoading,
    clearSession,
  } = useAuth();

  const customerId =
    user?.id || user?._id || "";

  const isCustomer =
    Boolean(customerId) &&
    user?.role === "customer";

  const id = productId
    ? String(productId)
    : "";

  const key =
    isCustomer && id
      ? `${customerId}:${id}`
      : "";

  const [state, setState] = useState(
    INITIAL_STATE
  );

  const [mutation, setMutation] = useState({
    key: null,
    action: null,
    error: null,
  });

  const [version, setVersion] = useState(0);

  const scopeRef = useRef(null);

  const lockRef = useRef(null);

  const onChangedRef = useRef(onChanged);

  useEffect(() => {
    onChangedRef.current = onChanged;
  }, [onChanged]);

  // ACCOUNT AND PRODUCT REQUEST SCOPE

  useEffect(() => {
    const scope = {
      key,
      active: true,
    };

    scopeRef.current = scope;

    return () => {
      scope.active = false;

      if (scopeRef.current === scope) {
        scopeRef.current = null;
      }
    };
  }, [key]);

  // LOAD ELIGIBILITY

  useEffect(() => {
    if (!key || !id) return;

    const controller = new AbortController();

    let active = true;

    setState({
      key,
      eligibility: null,
      loading: true,
      error: null,
    });

    async function loadEligibility() {
      try {
        const response =
          await getReviewEligibility(
            id,
            controller.signal
          );

        if (
          !response.success ||
          !response.eligibility
        ) {
          throw new Error(
            "Invalid eligibility response."
          );
        }

        if (!active) return;

        setState({
          key,
          eligibility: response.eligibility,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted ||
          error.code === "ERR_CANCELED"
        ) {
          return;
        }

        const details = getReviewError(error);

        if (details.status === 401) {
          clearSession?.();
        }

        setState({
          key,
          eligibility: null,
          loading: false,
          error: details,
        });
      }
    }

    loadEligibility();

    return () => {
      active = false;
      controller.abort();
    };
  }, [key, id, version, clearSession]);

  const refreshEligibility = useCallback(() => {
    setVersion((previous) => previous + 1);
  }, []);

  // REFRESH WHEN THE CONNECTION RETURNS

  useEffect(() => {
    if (!key) return;

    window.addEventListener(
      "online",
      refreshEligibility
    );

    return () => {
      window.removeEventListener(
        "online",
        refreshEligibility
      );
    };
  }, [key, refreshEligibility]);

  // CURRENT CUSTOMER REVIEW

  const validState = state.key === key;

  const eligibility =
    key && validState
      ? state.eligibility
      : null;

  const existingReview =
    eligibility?.existingReview || null;

  const eligibilityLoading =
    Boolean(key) &&
    (!validState || state.loading);

  const eligibilityError =
    validState ? state.error : null;

  const canWrite =
    isCustomer &&
    !eligibilityLoading &&
    eligibility?.eligible === true &&
    !existingReview;

  const busy =
    mutation.key === key &&
    Boolean(mutation.action);

  const mutationError =
    mutation.key === key
      ? mutation.error
      : null;

  // CLEAR FORM ERROR

  const clearMutationError = useCallback(() => {
    setMutation((previous) => ({
      ...previous,
      error: null,
    }));
  }, []);

  // SHARED MUTATION HANDLER

  const runMutation = useCallback(
    async (action, request) => {
      const scope = scopeRef.current;

      if (
        !key ||
        !scope?.active ||
        scope.key !== key ||
        lockRef.current
      ) {
        return false;
      }

      const operation = {
        scope,
        action,
      };

      lockRef.current = operation;

      setMutation({
        key,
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

        if (!isCurrent()) {
          return false;
        }

        const messages = {
          create: "Review submitted successfully.",
          update: "Review updated successfully.",
          delete: "Review deleted successfully.",
        };

        // Invalidate old eligibility immediately.

        setState({
          key,
          eligibility: null,
          loading: true,
          error: null,
        });

        refreshEligibility();

        onChangedRef.current?.();

        toast.success(messages[action]);

        return true;
      } catch (error) {
        if (!isCurrent()) {
          return false;
        }

        const details = getReviewError(error);

        setMutation({
          key,
          action,
          error: details,
        });

        toast.error(details.message);

        if (details.status === 401) {
          clearSession?.();
        }

        // Reconcile with the server after conflicts,
        // ownership errors or uncertain outcomes.

        if (
          [403, 404, 409].includes(details.status) ||
          details.uncertain
        ) {
          setState({
            key,
            eligibility: null,
            loading: true,
            error: null,
          });

          refreshEligibility();

          onChangedRef.current?.();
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
    [key, refreshEligibility, clearSession]
  );

  // CREATE CUSTOMER REVIEW

  const submitReview = useCallback(
    async (values) => {
      if (
        !canWrite ||
        Object.keys(
          validateReviewForm(values)
        ).length
      ) {
        return false;
      }

      const data = {
        productId: id,
        rating: Number(values.rating),
        title: values.title?.trim() ?? "",
        comment: values.comment.trim(),
      };

      const orderId =
        eligibility?.verifiedPurchase?.orderId;

      if (orderId) {
        data.orderId = orderId;
      }

      return runMutation(
        "create",
        () => createReview(data)
      );
    },
    [canWrite, id, eligibility, runMutation]
  );

  // UPDATE CUSTOMER REVIEW

  const editReview = useCallback(
    async (values) => {
      if (
        !existingReview?._id ||
        eligibilityLoading ||
        Object.keys(
          validateReviewForm(values)
        ).length
      ) {
        return false;
      }

      const data = {
        rating: Number(values.rating),
        title: values.title?.trim() ?? "",
        comment: values.comment.trim(),
      };

      return runMutation(
        "update",
        () =>
          updateReview(
            existingReview._id,
            data
          )
      );
    },
    [
      existingReview,
      eligibilityLoading,
      runMutation,
    ]
  );

  // DELETE CUSTOMER REVIEW

  const removeReview = useCallback(
    async () => {
      if (
        !existingReview?._id ||
        eligibilityLoading
      ) {
        return false;
      }

      return runMutation(
        "delete",
        () =>
          deleteReview(existingReview._id)
      );
    },
    [
      existingReview,
      eligibilityLoading,
      runMutation,
    ]
  );

  return {
    authLoading,

    isAuthenticated: Boolean(customerId),

    isCustomer,

    eligibility,

    eligibilityLoading,

    eligibilityError,

    existingReview,

    canWrite,

    busy,

    busyAction:
      mutation.key === key
        ? mutation.action
        : null,

    mutationError,

    submitReview,

    editReview,

    removeReview,

    refreshEligibility,

    clearMutationError,
  };
}
