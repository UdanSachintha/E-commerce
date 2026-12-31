import api from "../../../shared/services/api";

// GET CUSTOMER ORDER DETAILS

export async function getCustomerOrderById(
  orderId,
  signal
) {
  const response = await api.get(
    `/orders/${encodeURIComponent(orderId)}`,
    {
      signal,
    }
  );

  return response.data;
}

// NORMALIZE ORDER ERRORS

export function getOrderError(error) {
  const status =
    error.response?.status || 0;

  const data = error.response?.data;

  if (status === 404 && data?.code !== "ORDER_NOT_FOUND") {
    return {
      status,
      code: "ORDER_LOOKUP_UNAVAILABLE",
      message: "Order details are temporarily unavailable. Try loading this page again before placing another order.",
    };
  }

  const messages = {
    400: "The order reference is invalid.",

    401: "Please sign in to view your order.",

    403: "You do not have permission to view this order.",

    404: "This order could not be found.",

    500: "Unable to load your order. Please try again.",
  };

  return {
    status,

    code:
      data?.code ||
      "ORDER_REQUEST_FAILED",

    message:
      data?.message ||
      messages[status] ||
      "Unable to connect to the server. Check your connection and try again.",
  };
}

// Retrieve customer order history

export async function getCustomerOrders(
  params = {},
  signal
) {
  const response = await api.get("/orders", {
    params,
    signal,
  });

  return response.data;
}

// Retrieve customer order statistics

export async function getCustomerOrderSummary(
  signal
) {
  const response = await api.get(
    "/orders/summary",
    {
      signal,
    }
  );

  return response.data;
}
