import api from "../../../shared/services/api";

// GET WISHLIST

export async function getWishlist(signal) {
  const response = await api.get(
    "/wishlist",
    {
      signal,
    }
  );

  return response.data;
}

// GET WISHLIST COUNT

export async function getWishlistCount(signal) {
  const response = await api.get(
    "/wishlist/count",
    {
      signal,
    }
  );

  return response.data;
}

// ADD PRODUCT

export async function addWishlistItem(productId) {
  const response = await api.post(
    "/wishlist/items",
    {
      productId,
    }
  );

  return response.data;
}

// REMOVE PRODUCT

export async function removeWishlistItem(productId) {
  const response = await api.delete(
    `/wishlist/items/${encodeURIComponent(productId)}`
  );

  return response.data;
}

// CLEAR WISHLIST

export async function clearWishlist() {
  const response = await api.delete(
    "/wishlist"
  );

  return response.data;
}