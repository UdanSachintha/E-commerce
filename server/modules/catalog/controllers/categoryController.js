import mongoose from "mongoose";

import Category from "../models/Category.js";
import Product from "../models/Product.js";

import { generateSlug } from "../utils/generateSlug.js";

// ==========================================
// ALLOWED CATEGORY FIELDS
// ==========================================

const allowedCategoryFields = [
  "name",
  "description",
  "parentCategory",
  "image",
  "isActive",
  "displayOrder",
];

// ==========================================
// CUSTOM CATEGORY ERROR
// ==========================================

class CategoryError extends Error {
  constructor(message, statusCode = 400) {
    super(message);

    this.statusCode = statusCode;
  }
}

// ==========================================
// OBJECT ID VALIDATION
// ==========================================

const isValidId = (id) => {
  return (
    typeof id === "string" &&
    mongoose.isObjectIdOrHexString(id)
  );
};

// ==========================================
// ESCAPE REGULAR EXPRESSION
// ==========================================

const escapeRegex = (value) => {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// ==========================================
// FORMAT CATEGORY RESPONSE
// ==========================================

const formatCategory = (category) => {
  const parent = category.parentCategory;

  let parentCategory = null;

  if (parent) {
    if (parent.name !== undefined) {
      parentCategory = {
        _id: parent._id,
        name: parent.name,
        slug: parent.slug,
        isActive: parent.isActive,
      };
    } else {
      parentCategory = parent;
    }
  }

  return {
    _id: category._id,

    name: category.name,

    slug: category.slug,

    description: category.description,

    parentCategory,

    image: category.image,

    isActive: category.isActive,

    displayOrder: category.displayOrder,

    createdAt: category.createdAt,

    updatedAt: category.updatedAt,
  };
};

// ==========================================
// EXTRACT ALLOWED CATEGORY DATA
// ==========================================

const extractCategoryData = (body) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new CategoryError(
      "Category data must be a JSON object."
    );
  }

  const invalidFields = Object.keys(body).filter(
    (field) => !allowedCategoryFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new CategoryError(
      `Unsupported fields: ${invalidFields.join(", ")}`
    );
  }

  const data = {};

  for (const field of allowedCategoryFields) {
    if (
      Object.prototype.hasOwnProperty.call(body, field)
    ) {
      data[field] = body[field];
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(
      data,
      "parentCategory"
    )
  ) {
    if (data.parentCategory === "") {
      data.parentCategory = null;
    }

    if (
      data.parentCategory !== null &&
      !isValidId(data.parentCategory)
    ) {
      throw new CategoryError(
        "Invalid parent category ID."
      );
    }
  }

  return data;
};

// ==========================================
// CATEGORY ERROR HANDLER
// ==========================================

const handleCategoryError = (error, res, next) => {
  if (error instanceof CategoryError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message:
        "A category with the same slug already exists.",
    });
  }

  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map(
      (item) => ({
        field: item.path,
        message: item.message,
      })
    );

    return res.status(400).json({
      success: false,
      message: "Category validation failed.",
      errors,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid category data.",
    });
  }

  if (error.name === "VersionError") {
    return res.status(409).json({
      success: false,
      message:
        "This category was modified by another request. Please reload and try again.",
    });
  }

  return next(error);
};

// ==========================================
// VALIDATE PARENT CATEGORY
// ==========================================

const validateParentCategory = async (
  parentCategoryId,
  categoryId = null
) => {
  if (parentCategoryId === null) {
    return null;
  }

  const parentId = String(parentCategoryId).toLowerCase();

  if (!isValidId(parentId)) {
    throw new CategoryError(
      "Invalid parent category ID."
    );
  }

  const currentCategoryId = categoryId
  ? String(categoryId).toLowerCase()
  : null;

  if (parentId === currentCategoryId) {
    throw new CategoryError(
      "A category cannot be its own parent."
    );
  }

  const visited = new Set();

  let currentParentId = parentId;

  let parentCategory = null;

  while (currentParentId) {
    if (currentParentId === currentCategoryId) {
      throw new CategoryError(
        "Circular category relationships are not allowed."
      );
    }

    if (visited.has(currentParentId)) {
      throw new CategoryError(
        "The category hierarchy contains a circular relationship.",
        409
      );
    }

    visited.add(currentParentId);

    const currentParent = await Category.findById(
      currentParentId
    ).select(
      "_id name slug parentCategory isActive"
    );

    if (!currentParent) {
      throw new CategoryError(
        "Parent category does not exist.",
        404
      );
    }

    if (!parentCategory) {
      parentCategory = currentParent;
    }

    currentParentId = currentParent.parentCategory
      ? String(currentParent.parentCategory)
      : null;
  }

  return parentCategory;
};

// ==========================================
// CHECK DUPLICATE CATEGORY NAME
// ==========================================

const checkDuplicateCategoryName = async (
  name,
  parentCategory = null,
  excludeCategoryId = null
) => {
  if (typeof name !== "string") {
    throw new CategoryError(
      "Category name must be a string."
    );
  }

  const normalizedName = name.trim();

  if (normalizedName.length < 2) {
    throw new CategoryError(
      "Category name must contain at least 2 characters."
    );
  }

  const filter = {
    name: {
      $regex: `^${escapeRegex(normalizedName)}$`,
      $options: "i",
    },

    parentCategory,
  };

  if (excludeCategoryId) {
    filter._id = {
      $ne: excludeCategoryId,
    };
  }

  const existingCategory = await Category.exists(
    filter
  );

  if (existingCategory) {
    throw new CategoryError(
      "A category with this name already exists under the selected parent.",
      409
    );
  }
};

// ==========================================
// GET PUBLICLY VISIBLE CATEGORIES
// ==========================================

const getVisibleCategories = async () => {
  const categories = await Category.find()
    .sort({
      displayOrder: 1,
      name: 1,
      _id: 1,
    })
    .lean();

  const categoryMap = new Map(
    categories.map((category) => [
      String(category._id),
      category,
    ])
  );

  const visibilityCache = new Map();

  const isVisible = (
    category,
    visited = new Set()
  ) => {
    const categoryId = String(category._id);

    if (visibilityCache.has(categoryId)) {
      return visibilityCache.get(categoryId);
    }

    if (visited.has(categoryId)) {
      return false;
    }

    if (!category.isActive) {
      visibilityCache.set(categoryId, false);

      return false;
    }

    if (!category.parentCategory) {
      visibilityCache.set(categoryId, true);

      return true;
    }

    visited.add(categoryId);

    const parent = categoryMap.get(
      String(category.parentCategory)
    );

    const visible = parent
      ? isVisible(parent, visited)
      : false;

    visibilityCache.set(categoryId, visible);

    return visible;
  };

  return categories.filter((category) =>
    isVisible(category)
  );
};

// ==========================================
// CREATE CATEGORY
// POST /api/admin/categories
// ==========================================

export const createCategory = async (
  req,
  res,
  next
) => {
  try {
    const data = extractCategoryData(req.body);

    if (
      typeof data.name !== "string" ||
      !data.name.trim()
    ) {
      throw new CategoryError(
        "Category name is required."
      );
    }

    data.name = data.name.trim();

    const parentCategory =
      data.parentCategory ?? null;

    // Validate parent category

    await validateParentCategory(parentCategory);

    // Check duplicate category name

    await checkDuplicateCategoryName(
      data.name,
      parentCategory
    );

    // Generate slug

    const slug = generateSlug(data.name);

    if (!slug) {
      throw new CategoryError(
        "Unable to generate a valid category slug."
      );
    }

    // Check duplicate slug

    const existingSlug = await Category.exists({
      slug,
    });

    if (existingSlug) {
      throw new CategoryError(
        "A category with this slug already exists.",
        409
      );
    }

    // Create category

    const category = await Category.create({
      ...data,
      slug,
      parentCategory,
    });

    await category.populate(
      "parentCategory",
      "name slug isActive"
    );

    return res.status(201).json({
      success: true,

      message: "Category created successfully.",

      category: formatCategory(category),
    });
  } catch (error) {
    return handleCategoryError(error, res, next);
  }
};

// ==========================================
// GET ALL ADMIN CATEGORIES
// GET /api/admin/categories
// ==========================================

export const getAdminCategories = async (
  req,
  res,
  next
) => {
  try {
    const {
      search = "",
      status = "all",
      parent = "all",
      sort = "displayOrder",
    } = req.query;

    const page = Number(req.query.page ?? 1);

    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > 100000
    ) {
      throw new CategoryError(
        "Invalid page number."
      );
    }

    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      throw new CategoryError(
        "Limit must be between 1 and 100."
      );
    }

    const skip = (page - 1) * limit;

    const filter = {};

    // Search

    if (
      typeof search !== "string" ||
      search.length > 100
    ) {
      throw new CategoryError(
        "Invalid search value."
      );
    }

    if (search.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { slug: searchRegex },
        { description: searchRegex },
      ];
    }

    // Filter by status

    if (
      !["all", "active", "inactive"].includes(status)
    ) {
      throw new CategoryError(
        "Invalid category status filter."
      );
    }

    if (status === "active") {
      filter.isActive = true;
    }

    if (status === "inactive") {
      filter.isActive = false;
    }

    // Filter by parent category

    if (parent === "root") {
      filter.parentCategory = null;
    } else if (parent === "subcategories") {
      filter.parentCategory = {
        $ne: null,
      };
    } else if (parent !== "all") {
      if (!isValidId(parent)) {
        throw new CategoryError(
          "Invalid parent category filter."
        );
      }

      filter.parentCategory = parent;
    }

    // Sorting options

    const sortOptions = {
      displayOrder: {
        displayOrder: 1,
        name: 1,
        _id: 1,
      },

      nameAsc: {
        name: 1,
        _id: 1,
      },

      nameDesc: {
        name: -1,
        _id: 1,
      },

      newest: {
        createdAt: -1,
        _id: -1,
      },

      oldest: {
        createdAt: 1,
        _id: 1,
      },
    };

    if (
      typeof sort !== "string" ||
      !Object.prototype.hasOwnProperty.call(
        sortOptions,
        sort
      )
    ) {
      throw new CategoryError(
        "Invalid sorting option."
      );
    }

    const [
      categories,
      total,
      totalCategories,
      activeCategories,
      inactiveCategories,
      mainCategories,
      subcategories,
    ] = await Promise.all([
      Category.find(filter)
        .populate(
          "parentCategory",
          "name slug isActive"
        )
        .sort(sortOptions[sort])
        .skip(skip)
        .limit(limit)
        .lean(),

      Category.countDocuments(filter),

      Category.countDocuments(),

      Category.countDocuments({
        isActive: true,
      }),

      Category.countDocuments({
        isActive: false,
      }),

      Category.countDocuments({
        parentCategory: null,
      }),

      Category.countDocuments({
        parentCategory: { $ne: null },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      success: true,

      categories: categories.map(formatCategory),

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },

      summary: {
        totalCategories,
        activeCategories,
        inactiveCategories,
        mainCategories,
        subcategories,
      },
    });
  } catch (error) {
    return handleCategoryError(error, res, next);
  }
};

// ==========================================
// GET ADMIN CATEGORY BY ID
// GET /api/admin/categories/:id
// ==========================================

export const getAdminCategoryById = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      throw new CategoryError(
        "Invalid category ID."
      );
    }

    const category = await Category.findById(id)
      .populate(
        "parentCategory",
        "name slug isActive"
      )
      .lean();

    if (!category) {
      throw new CategoryError(
        "Category not found.",
        404
      );
    }

    const childCount =
      await Category.countDocuments({
        parentCategory: category._id,
      });

    return res.status(200).json({
      success: true,

      category: {
        ...formatCategory(category),
        childCount,
      },
    });
  } catch (error) {
    return handleCategoryError(error, res, next);
  }
};

// ==========================================
// UPDATE CATEGORY
// PATCH /api/admin/categories/:id
// ==========================================

export const updateCategory = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      throw new CategoryError(
        "Invalid category ID."
      );
    }

    const data = extractCategoryData(req.body);

    if (Object.keys(data).length === 0) {
      throw new CategoryError(
        "At least one category field is required."
      );
    }

    const category = await Category.findById(id);

    if (!category) {
      throw new CategoryError(
        "Category not found.",
        404
      );
    }

    if (
  Object.prototype.hasOwnProperty.call(data, "image") &&
  category.image?.publicId
) {
  throw new CategoryError(
    "Managed images must be updated using the image management service.",
    409
  );
}

    // Determine updated category name

    const updatedName =
      data.name !== undefined
        ? data.name
        : category.name;

    if (
      typeof updatedName !== "string" ||
      !updatedName.trim()
    ) {
      throw new CategoryError(
        "Category name is required."
      );
    }

    // Determine updated parent

    const updatedParent =
      data.parentCategory !== undefined
        ? data.parentCategory
        : category.parentCategory;

    // Validate hierarchy

    await validateParentCategory(
      updatedParent,
      category._id
    );

    // Check duplicate category name

    await checkDuplicateCategoryName(
      updatedName,
      updatedParent,
      category._id
    );

    // Apply permitted changes

    for (const field of allowedCategoryFields) {
      if (
        Object.prototype.hasOwnProperty.call(
          data,
          field
        )
      ) {
        category[field] = data[field];
      }
    }

    // Preserve the existing slug

    await category.save();

    await category.populate(
      "parentCategory",
      "name slug isActive"
    );

    return res.status(200).json({
      success: true,

      message: "Category updated successfully.",

      category: formatCategory(category),
    });
  } catch (error) {
    return handleCategoryError(error, res, next);
  }
};

// ==========================================
// UPDATE CATEGORY STATUS
// PATCH /api/admin/categories/:id/status
// ==========================================

export const updateCategoryStatus = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      throw new CategoryError(
        "Invalid category ID."
      );
    }

    if (
      !req.body ||
      typeof req.body.isActive !== "boolean"
    ) {
      throw new CategoryError(
        "isActive must be a boolean value."
      );
    }

    if (
      Object.keys(req.body).some(
        (field) => field !== "isActive"
      )
    ) {
      throw new CategoryError(
        "Only isActive can be updated using this endpoint."
      );
    }

    const category = await Category.findById(id);

    if (!category) {
      throw new CategoryError(
        "Category not found.",
        404
      );
    }

    category.isActive = req.body.isActive;

    await category.save();

    await category.populate(
      "parentCategory",
      "name slug isActive"
    );

    return res.status(200).json({
      success: true,

      message: category.isActive
        ? "Category activated successfully."
        : "Category deactivated successfully.",

      category: formatCategory(category),
    });
  } catch (error) {
    return handleCategoryError(error, res, next);
  }
};

// ==========================================
// DELETE CATEGORY
// DELETE /api/admin/categories/:id
// ==========================================

export const deleteCategory = async (
  req,
  res,
  next
) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      throw new CategoryError(
        "Invalid category ID."
      );
    }

    const category = await Category.findById(id);

    if (!category) {
      throw new CategoryError(
        "Category not found.",
        404
      );
    }

    const productExists = await Product.exists({
  category: category._id,
});

if (productExists) {
  return res.status(409).json({
    success: false,
    message:
      "Cannot delete a category that contains products. Move or remove its products first.",
  });
}

    // Check for subcategories

    const hasSubcategories = await Category.exists({
      parentCategory: category._id,
    });

    if (hasSubcategories) {
      throw new CategoryError(
        "Cannot delete a category that contains subcategories. Remove or reassign its subcategories first.",
        409
      );
    }

    // Prevent deletion of categories with managed
    // Cloudinary images until image cleanup is implemented

    if (category.image?.publicId) {
      throw new CategoryError(
        "Remove the managed category image before deleting this category.",
        409
      );
    }

    // Product reference validation will be
    // implemented in Stage 6.2.

    await category.deleteOne();

    return res.status(200).json({
      success: true,

      message: "Category deleted successfully.",
    });
  } catch (error) {
    return handleCategoryError(error, res, next);
  }
};

// ==========================================
// BUILD CATEGORY TREE
// ==========================================

const buildCategoryTree = (categories) => {
  const categoryMap = new Map();

  const roots = [];

  for (const category of categories) {
    categoryMap.set(
      String(category._id),
      {
        ...formatCategory(category),
        children: [],
      }
    );
  }

  for (const category of categories) {
    const currentCategory = categoryMap.get(
      String(category._id)
    );

    if (category.parentCategory) {
      const parent = categoryMap.get(
        String(category.parentCategory)
      );

      if (parent) {
        parent.children.push(currentCategory);
      }
    } else {
      roots.push(currentCategory);
    }
  }

  return roots;
};

// ==========================================
// GET PUBLIC CATEGORIES
// GET /api/categories
// ==========================================

export const getPublicCategories = async (
  req,
  res,
  next
) => {
  try {
    const { format = "tree" } = req.query;

    if (!["tree", "flat"].includes(format)) {
      throw new CategoryError(
        "Invalid category response format."
      );
    }

    const categories =
      await getVisibleCategories();

    const result =
      format === "flat"
        ? categories.map(formatCategory)
        : buildCategoryTree(categories);

    return res.status(200).json({
      success: true,

      format,

      total: categories.length,

      categories: result,
    });
  } catch (error) {
    return handleCategoryError(error, res, next);
  }
};

// ==========================================
// GET PUBLIC CATEGORY BY SLUG
// GET /api/categories/:slug
// ==========================================

export const getPublicCategoryBySlug = async (
  req,
  res,
  next
) => {
  try {
    const { slug } = req.params;

    if (
      typeof slug !== "string" ||
      slug.length > 150 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    ) {
      throw new CategoryError(
        "Invalid category slug."
      );
    }

    const visibleCategories =
      await getVisibleCategories();

    const category = visibleCategories.find(
      (item) => item.slug === slug
    );

    if (!category) {
      throw new CategoryError(
        "Category not found.",
        404
      );
    }

    const subcategories =
      visibleCategories.filter(
        (item) =>
          item.parentCategory &&
          String(item.parentCategory) ===
            String(category._id)
      );

    const parent = category.parentCategory
      ? visibleCategories.find(
          (item) =>
            String(item._id) ===
            String(category.parentCategory)
        )
      : null;

    return res.status(200).json({
      success: true,

      category: {
        ...formatCategory(category),

        parentCategory: parent
          ? {
              _id: parent._id,
              name: parent.name,
              slug: parent.slug,
            }
          : null,

        subcategories:
          subcategories.map(formatCategory),
      },
    });
  } catch (error) {
    return handleCategoryError(error, res, next);
  }
};