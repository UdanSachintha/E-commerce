
import api from "../../../shared/services/api";

async function get(url, params = {}, signal) {
  const response = await api.get(url, {
    params,
    signal,
  });

  return response.data;
}

async function patch(url, data) {
  const response = await api.patch(url, data);
  return response.data;
}

// INVENTORY

export const getInventory = (params, signal) =>
  get("/admin/inventory", params, signal);

export const getInventoryStats = (signal) =>
  get("/admin/inventory/stats", {}, signal);

export const getStockMovements = (params, signal) =>
  get("/admin/inventory/movements", params, signal);

export const adjustStock = (id, data) =>
  patch(`/admin/inventory/${id}/adjust`, data);

// ORDERS

export const getOrders = (params, signal) =>
  get("/admin/orders", params, signal);

export const getOrderStats = (signal) =>
  get("/admin/orders/stats", {}, signal);

export const getOrderById = (id, signal) =>
  get(`/admin/orders/${id}`, {}, signal);

export const updateOrderStatus = (id, data) =>
  patch(`/admin/orders/${id}/status`, data);

export const recordCashPayment = (id) =>
  patch(`/admin/orders/${id}/cash-payment`, {});

// CUSTOMERS

export const getCustomers = (params, signal) =>
  get("/admin/customers", params, signal);

export const getCustomerStats = (signal) =>
  get("/admin/customers/stats", {}, signal);

export const getCustomerById = (id, signal) =>
  get(`/admin/customers/${id}`, {}, signal);

export const updateCustomerStatus = (id, isActive) =>
  patch(`/admin/customers/${id}/status`, {
    isActive,
  });

// REVIEWS

export const getReviews = (params, signal) =>
  get("/admin/reviews", params, signal);

export const getReviewStats = (signal) =>
  get("/admin/reviews/stats", {}, signal);

export const updateReviewStatus = (id, data) =>
  patch(`/admin/reviews/${id}/status`, data);

export async function deleteReview(id) {
  const response = await api.delete(
    `/admin/reviews/${id}`
  );

  return response.data;
}
