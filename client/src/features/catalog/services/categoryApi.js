import api from "../../../shared/services/api";

// ==========================================
// PUBLIC CATEGORY APIS
// ==========================================

export const getPublicCategories = async (
  format = "tree"
) => {
  const response = await api.get("/categories", {
    params: { format },
  });

  return response.data;
};

export const getPublicCategoryBySlug = async (slug) => {
  const response = await api.get(
    `/categories/${encodeURIComponent(slug)}`
  );

  return response.data;
};

// ==========================================
// ADMIN CATEGORY APIS
// ==========================================

export const getAdminCategories = async (
  params = {},
  signal
) => {
  const response = await api.get("/admin/categories", {
    params,
    signal,
  });

  return response.data;
};

export const getAdminCategoryById = async (id) => {
  const response = await api.get(
    `/admin/categories/${id}`
  );

  return response.data;
};

export const createCategory = async (categoryData) => {
  const response = await api.post(
    "/admin/categories",
    categoryData
  );

  return response.data;
};

export const updateCategory = async (
  id,
  categoryData
) => {
  const response = await api.patch(
    `/admin/categories/${id}`,
    categoryData
  );

  return response.data;
};

export const updateCategoryStatus = async (
  id,
  isActive
) => {
  const response = await api.patch(
    `/admin/categories/${id}/status`,
    { isActive }
  );

  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await api.delete(
    `/admin/categories/${id}`
  );

  return response.data;
};

// ==========================================
// GET CATEGORY OPTIONS FOR PARENT DROPDOWN
// ==========================================

export const getAllAdminCategoryOptions = async (
  signal
) => {
  const categories = [];

  let page = 1;

  while (true) {
    const response = await getAdminCategories(
      {
        page,
        limit: 100,
        status: "all",
        parent: "all",
        sort: "nameAsc",
      },
      signal
    );

    categories.push(...response.categories);

    if (!response.pagination.hasNextPage) {
      break;
    }

    page += 1;
  }

  return categories;
};