import api from "../../../shared/services/api";

export async function getCart(signal) {
  const response = await api.get("/cart", {
    signal,
  });

  return response.data;
}

export async function getCartCount(signal) {
  const response = await api.get(
    "/cart/count",
    { signal }
  );

  return response.data;
}

export async function addCartItem(
  productId,
  quantity = 1
) {
  const response = await api.post(
    "/cart/items",
    {
      productId,
      quantity,
    }
  );

  return response.data;
}

export async function updateCartItem(
  productId,
  quantity
) {
  const response = await api.patch(
    `/cart/items/${encodeURIComponent(productId)}`,
    {
      quantity,
    }
  );

  return response.data;
}

export async function removeCartItem(productId) {
  const response = await api.delete(
    `/cart/items/${encodeURIComponent(productId)}`
  );

  return response.data;
}

export async function clearCart() {
  const response = await api.delete("/cart");

  return response.data;
}

export async function validateCartCheckout(
  expectedItems
) {
  const response = await api.post(
    "/cart/validate",
    {
      expectedItems,
    }
  );

  return response.data;
}

export async function verifyCartCheckout(
  token,
  signal
) {
  const response = await api.post(
    "/cart/verify-checkout",
    {
      token,
    },
    {
      signal,
    }
  );

  return response.data;
}