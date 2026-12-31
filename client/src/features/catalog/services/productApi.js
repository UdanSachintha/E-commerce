
import api from "../../../shared/services/api";

// ==========================================
// ADMIN PRODUCT APIs
// ==========================================

export async function getProducts(
  params = {},
  signal
) {
  const response = await api.get(
    "/admin/products",
    {
      params,
      signal,
    }
  );

  return response.data;
}

export async function getProductStats() {
  const response = await api.get(
    "/admin/products/stats"
  );

  return response.data;
}

export async function getProduct(id) {
  const response = await api.get(
    `/admin/products/${id}`
  );

  return response.data;
}

export async function createProduct(data) {
  const response = await api.post(
    "/admin/products",
    data
  );

  return response.data;
}

export async function updateProduct(id, data) {
  const response = await api.patch(
    `/admin/products/${id}`,
    data
  );

  return response.data;
}

export async function updateProductStatus(
  id,
  data
) {
  const response = await api.patch(
    `/admin/products/${id}/status`,
    data
  );

  return response.data;
}

export async function updateFeaturedStatus(
  id,
  data
) {
  const response = await api.patch(
    `/admin/products/${id}/featured`,
    data
  );

  return response.data;
}

export async function updateProductStock(
  id,
  data
) {
  const response = await api.patch(
    `/admin/products/${id}/stock`,
    data
  );

  return response.data;
}

export async function deleteProduct(id) {
  const response = await api.delete(
    `/admin/products/${id}`
  );

  return response.data;
}

// ==========================================
// CATEGORY SELECTION
// ==========================================

export async function getProductCategories() {
  const categories = [];
  const limit = 100;

  let page = 1;
  let totalPages = 1;

  do {
    const response = await api.get(
      "/admin/categories",
      {
        params: { page, limit },
      }
    );

    const data = response.data;

    if (!Array.isArray(data.categories)) {
      throw new Error(
        "Invalid category API response."
      );
    }

    categories.push(...data.categories);

    totalPages =
      Number(data.pagination?.totalPages) || 1;

    page += 1;
  } while (page <= totalPages);

  return [
    ...new Map(
      categories.map((category) => [
        category._id,
        category,
      ])
    ).values(),
  ];
}

// ==========================================
// PUBLIC PRODUCT APIs
// ==========================================

export async function getPublicProducts(
  params = {},
  signal
) {
  const response = await api.get(
    "/products",
    { params, signal }
  );

  return response.data;
}

export async function getAllPublicProducts(
  signal,
  params = {}
) {
  const products = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await getPublicProducts(
      { ...params, page, limit: 100 },
      signal
    );

    if (
      !response?.success ||
      !Array.isArray(response.products)
    ) {
      throw new Error(
        "Invalid public products response."
      );
    }

    products.push(...response.products);

    totalPages = Math.max(
      1,
      Number(response.pagination?.totalPages) || 1
    );

    page += 1;
  } while (page <= totalPages);

  return products;
}

export async function getFeaturedProducts(
  params = {},
  signal
) {
  const response = await api.get(
    "/products/featured",
    {
      params,
      signal,
    }
  );

  return response.data;
}

export async function getPublicProduct(
  slug,
  signal
) {
  const response = await api.get(
    `/products/${encodeURIComponent(slug)}`,
    { signal }
  );

  return response.data;
}
