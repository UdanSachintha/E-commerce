import api from "./api";

// GET CUSTOMER CART

export async function getCart(signal) {
  const response = await api.get("/cart", {
    signal,
  });

  return response.data;
}

// GET CART COUNT

export async function getCartCount(signal) {
  const response = await api.get("/cart/count", {
    signal,
  });

  return response.data;
}

// ADD PRODUCT TO CART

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

// UPDATE PRODUCT QUANTITY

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

// REMOVE PRODUCT FROM CART

export async function removeCartItem(productId) {
  const response = await api.delete(
    `/cart/items/${encodeURIComponent(productId)}`
  );

  return response.data;
}

// CLEAR SHOPPING CART

export async function clearCart() {
  const response = await api.delete("/cart");

  return response.data;
}