import api from "./api";

// GET PUBLIC PRODUCT REVIEWS

export async function getPublicProductReviews(
  productId,
  params = {},
  signal
) {
  const response = await api.get(
    `/products/${encodeURIComponent(productId)}/reviews`,
    {
      params,
      signal,
    }
  );

  return response.data;
}

// GET PRODUCT RATING SUMMARY

export async function getProductRatingSummary(
  productId,
  signal
) {
  const response = await api.get(
    `/products/${encodeURIComponent(productId)}/reviews/summary`,
    {
      signal,
    }
  );

  return response.data;
}

// REVIEW API ERROR HANDLING

export function getReviewError(error) {
  const status = error.response?.status;

  const code = error.response?.data?.code;

  if (status === 404) {
    return {
      status,
      code,
      message: "This product is no longer available.",
      retryable: false,
    };
  }

  if (status === 400) {
    return {
      status,
      code,
      message: "Invalid review request.",
      retryable: false,
    };
  }

  if (status === 429) {
    return {
      status,
      code,
      message: "Too many requests. Please try again shortly.",
      retryable: true,
    };
  }

  if (!error.response) {
    return {
      status: null,
      code: "NETWORK_ERROR",
      message: "Unable to connect. Please check your internet connection.",
      retryable: true,
    };
  }

  return {
    status,
    code: code || "REVIEW_REQUEST_FAILED",
    message: "Unable to load reviews. Please try again.",
    retryable: true,
  };
}