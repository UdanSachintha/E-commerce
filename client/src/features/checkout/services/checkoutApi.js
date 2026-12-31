import api from "../../../shared/services/api";

// GET AVAILABLE PAYMENT METHODS

export async function getPaymentMethods(signal) {
  const response = await api.get(
    "/checkout/payment-methods",
    { signal }
  );

  return response.data;
}

// CREATE CHECKOUT PREVIEW

export async function createCheckoutPreview(
  data,
  signal
) {
  const response = await api.post(
    "/checkout/preview",
    data,
    { signal }
  );

  return response.data;
}

// VERIFY CHECKOUT

export async function verifyCheckout(
  data,
  signal
) {
  const response = await api.post(
    "/checkout/verify",
    data,
    { signal }
  );

  return response.data;
}

// PLACE ORDER

export async function placeOrder(data) {
  const response = await api.post(
    "/checkout/place-order",
    data,
    {
      timeout: 120000,
    }
  );

  return response.data;
}

// NORMALIZE CHECKOUT ERRORS

export function getCheckoutError(error) {
  const data = error.response?.data;

  return {
    status: error.response?.status || 0,

    code: data?.code || "REQUEST_FAILED",

    message:
      data?.message ||
      "Unable to complete the request. Please try again.",

    issues: data?.issues || [],

    changes: data?.changes || [],

    updatedCheckout:
      data?.updatedCheckout || null,

    uncertain:
      !error.response ||
      error.response.status >= 500 ||
      error.response.status === 408 ||
      error.response.status === 429,
  };
}