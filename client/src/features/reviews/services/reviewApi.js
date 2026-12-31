import api from "../../../shared/services/api";

// PUBLIC PRODUCT REVIEWS

export async function getPublicProductReviews(
  productId,
  params = {},
  signal
) {
  const response = await api.get(
    `/products/${encodeURIComponent(productId)}/reviews`,
    { params, signal }
  );

  return response.data;
}

// PRODUCT RATING SUMMARY

export async function getProductRatingSummary(
  productId,
  signal
) {
  const response = await api.get(
    `/products/${encodeURIComponent(productId)}/reviews/summary`,
    { signal }
  );

  return response.data;
}

// REVIEW ELIGIBILITY

export async function getReviewEligibility(
  productId,
  signal
) {
  const response = await api.get(
    `/reviews/eligibility/${encodeURIComponent(productId)}`,
    { signal }
  );

  return response.data;
}

// CUSTOMER REVIEW HISTORY

export async function getCustomerReviews(
  params = {},
  signal
) {
  const response = await api.get("/reviews/me", {
    params,
    signal,
  });

  return response.data;
}

// CUSTOMER REVIEW DETAILS

export async function getCustomerReview(
  reviewId,
  signal
) {
  const response = await api.get(
    `/reviews/${encodeURIComponent(reviewId)}`,
    { signal }
  );

  return response.data;
}

// CREATE REVIEW

export async function createReview(data) {
  const response = await api.post(
    "/reviews",
    data
  );

  return response.data;
}

// UPDATE REVIEW

export async function updateReview(
  reviewId,
  data
) {
  const response = await api.patch(
    `/reviews/${encodeURIComponent(reviewId)}`,
    data
  );

  return response.data;
}

// DELETE REVIEW

export async function deleteReview(reviewId) {
  const response = await api.delete(
    `/reviews/${encodeURIComponent(reviewId)}`
  );

  return response.data;
}

// API ERROR HANDLING

export function getReviewError(error) {
  const status = error.response?.status;

  const data = error.response?.data;

  const code = data?.code;

  const messages = {
    400: "Please check the submitted review details.",
    401: "Your session has expired. Please sign in again.",
    403: "You are not permitted to perform this review action.",
    404: "The requested product or review is no longer available.",
    409: "A review conflict occurred. Please refresh your review details.",
    422: "Please correct the review validation errors.",
    429: "Too many requests. Please try again shortly.",
  };

  const serverMessage =
    typeof data?.message === "string"
      ? data.message
      : null;

  if (!error.response) {
    return {
      status: null,
      code: "NETWORK_ERROR",
      message:
        "Unable to confirm the request. Please check your connection.",
      retryable: true,
      uncertain: true,
    };
  }

  return {
    status,
    code: code || "REVIEW_REQUEST_FAILED",

    message:
      status < 500
        ? serverMessage ||
          messages[status] ||
          "Unable to complete the review request."
        : "Something went wrong. Please try again.",

    errors: data?.errors || [],

    retryable:
      status === 429 ||
      status >= 500,

    uncertain: status >= 500,
  };
}

// ORDER PRODUCT REVIEW ELIGIBILITY

export async function getOrderReviewEligibility(
  orderId,
  signal
) {
  const response = await api.get(
    `/orders/${encodeURIComponent(orderId)}/review-eligibility`,
    {
      signal,
    }
  );

  return response.data;
}

// ADMIN REVIEW APIs

export async function getAdminReviews(
  params = {},
  signal
) {
  const response = await api.get(
    "/admin/reviews",
    {
      params,
      signal,
    }
  );

  return response.data;
}

export async function getAdminReviewStats(
  signal
) {
  const response = await api.get(
    "/admin/reviews/stats",
    { signal }
  );

  return response.data;
}

export async function getAdminReviewById(
  reviewId,
  signal
) {
  const response = await api.get(
    `/admin/reviews/${encodeURIComponent(reviewId)}`,
    { signal }
  );

  return response.data;
}

export async function moderateAdminReview(
  reviewId,
  data
) {
  const response = await api.patch(
    `/admin/reviews/${encodeURIComponent(reviewId)}/status`,
    data
  );

  return response.data;
}

export async function bulkModerateAdminReviews(
  data
) {
  const response = await api.patch(
    "/admin/reviews/bulk-status",
    data
  );

  return response.data;
}