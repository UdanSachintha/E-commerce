
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";

const PRODUCT_FIELDS = [
  "name",
  "sku",
  "description",
  "shortDescription",
  "brand",
  "category",
  "room",
  "tags",
  "price",
  "salePrice",
  "costPrice",
  "stock",
  "lowStockThreshold",
  "images",
  "material",
  "color",
  "dimensions",
  "weight",
  "assemblyRequired",
  "warranty",
  "careInstructions",
  "isActive",
  "isFeatured",
];

const PUBLIC_FIELDS = [
  "_id",
  "name",
  "slug",
  "description",
  "shortDescription",
  "brand",
  "category",
  "room",
  "tags",
  "price",
  "salePrice",
  "images",
  "material",
  "color",
  "dimensions",
  "weight",
  "assemblyRequired",
  "warranty",
  "careInstructions",
  "isFeatured",
  "createdAt",
  "effectivePrice",
  "discountPercentage",
  "stockStatus",
  "primaryImage",
  "isInStock",
  "averageRating",
  "reviewCount",
  "ratingDistribution",
];

const CATEGORY_FIELDS =
  "name slug parentCategory isActive";

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function handleError(error, res, next) {
  if (error.status) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {
    const field = Object.keys(
      error.keyPattern || error.keyValue || {}
    )[0];

    return res.status(409).json({
      success: false,
      message:
        field === "sku"
          ? "A product with this SKU already exists."
          : "A product with this unique identifier already exists.",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Product validation failed.",
      errors: Object.values(error.errors).map(
        (item) => ({
          field: item.path,
          message: item.message,
        })
      ),
    });
  }

  if (error.name === "VersionError") {
    return res.status(409).json({
      success: false,
      message:
        "This product was modified by another request. Please reload.",
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid product data.",
    });
  }

  return next(error);
}

function pickProductFields(body) {
  return Object.fromEntries(
    PRODUCT_FIELDS
      .filter((field) =>
        Object.hasOwn(body, field)
      )
      .map((field) => [field, body[field]])
  );
}

function escapeRegex(value) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}

function generateSlug(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function validateCategory(categoryId) {
  if (
    !mongoose.isObjectIdOrHexString(categoryId)
  ) {
    throw httpError(400, "Invalid category ID.");
  }

  const category = await Category.findById(
    categoryId
  );

  if (!category) {
    throw httpError(400, "Category does not exist.");
  }

  return category;
}

async function getCategoryTree() {
  return Category.find()
    .select(CATEGORY_FIELDS)
    .lean();
}

function getActiveCategoryIds(categories) {
  const categoryMap = new Map(
    categories.map((category) => [
      String(category._id),
      category,
    ])
  );

  function isHierarchyActive(id, visited = new Set()) {
    if (visited.has(id)) return false;

    const category = categoryMap.get(id);

    if (!category || !category.isActive) {
      return false;
    }

    if (!category.parentCategory) {
      return true;
    }

    visited.add(id);

    return isHierarchyActive(
      String(category.parentCategory),
      visited
    );
  }

  return categories
    .filter((category) =>
      isHierarchyActive(String(category._id))
    )
    .map((category) => category._id);
}

function getDescendantIds(categories, rootId) {
  const ids = new Set([String(rootId)]);

  let changed = true;

  while (changed) {
    changed = false;

    for (const category of categories) {
      const id = String(category._id);

      if (
        category.parentCategory &&
        ids.has(String(category.parentCategory)) &&
        !ids.has(id)
      ) {
        ids.add(id);
        changed = true;
      }
    }
  }

  return [...ids].map(
    (id) => new mongoose.Types.ObjectId(id)
  );
}

function formatPublicProduct(product) {
  const data = product.toObject({
    virtuals: true,
  });

  const result = Object.fromEntries(
    PUBLIC_FIELDS.map((field) => [
      field,
      data[field],
    ])
  );

  Object.assign(
    result,
    serializeProductRating(data)
  );

  result.images = (data.images || []).map(
    (image) => ({
      _id: image._id,
      url: image.url,
      altText: image.altText,
      isPrimary: image.isPrimary,
    })
  );

  return result;
}

async function findProduct(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw httpError(400, "Invalid product ID.");
  }

  const product = await Product.findById(id)
    .select("+costPrice");

  if (!product) {
    throw httpError(404, "Product not found.");
  }

  return product;
}

async function buildFilters(
  query,
  publicOnly = false
) {
  const conditions = [];

  const categories = await getCategoryTree();

  if (publicOnly) {
    conditions.push({
      isActive: true,
      category: {
        $in: getActiveCategoryIds(categories),
      },
    });
  }

  if (query.search?.trim()) {
    const search = new RegExp(
      escapeRegex(query.search.trim()),
      "i"
    );

    conditions.push({
      $or: [
        { name: search },
        { sku: search },
        { brand: search },
        { description: search },
        { tags: search },
      ],
    });
  }

  if (query.category) {
    const selected = categories.find(
      (category) =>
        String(category._id) === query.category ||
        category.slug === query.category
    );

    conditions.push({
      category: {
        $in: selected
          ? getDescendantIds(
              categories,
              selected._id
            )
          : [],
      },
    });
  }

  if (!publicOnly && query.status) {
    conditions.push({
      isActive: query.status === "active",
    });
  }

  if (query.featured !== undefined) {
    conditions.push({
      isFeatured: query.featured === "true",
    });
  }

  if (query.room) {
    conditions.push({ room: query.room });
  }

  if (query.stockStatus === "out-of-stock") {
    conditions.push({ stock: 0 });
  }

  if (query.stockStatus === "low-stock") {
    conditions.push({
      stock: { $gt: 0 },
      $expr: {
        $lte: ["$stock", "$lowStockThreshold"],
      },
    });
  }

  if (query.stockStatus === "in-stock") {
    conditions.push({
      $expr: {
        $gt: ["$stock", "$lowStockThreshold"],
      },
    });
  }

  const effectivePrice = {
    $ifNull: ["$salePrice", "$price"],
  };

  if (query.minPrice !== undefined) {
    conditions.push({
      $expr: {
        $gte: [
          effectivePrice,
          Number(query.minPrice),
        ],
      },
    });
  }

  if (query.maxPrice !== undefined) {
    conditions.push({
      $expr: {
        $lte: [
          effectivePrice,
          Number(query.maxPrice),
        ],
      },
    });
  }

  let filters = conditions.length
    ? { $and: conditions }
    : {};

  filters = applyRatingFilter(
    filters,
    Number(query.minRating || 0)
  );

  return filters;
}

async function getProductList(
  query,
  publicOnly = false
) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);
  const skip = (page - 1) * limit;

  const filters = await buildFilters(
    query,
    publicOnly
  );

  const sortOptions = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    "name-asc": { name: 1, _id: 1 },
    "name-desc": { name: -1, _id: 1 },
    "stock-asc": { stock: 1, _id: 1 },
    "stock-desc": { stock: -1, _id: 1 },
    "price-asc": {
      calculatedPrice: 1,
      _id: 1,
    },
    "price-desc": {
      calculatedPrice: -1,
      _id: 1,
    },
  };

  const sort =
    getRatingSort(query.sort) ||
    sortOptions[query.sort] ||
    sortOptions.newest;

  // Aggregation supports effective-price sorting.
  const [result] = await Product.aggregate([
    { $match: filters },
    {
      $facet: {
        items: [
          {
            $addFields: {
              calculatedPrice: {
                $ifNull: ["$salePrice", "$price"],
              },
            },
          },
          { $sort: sort },
          { $skip: skip },
          { $limit: limit },
          { $project: { _id: 1 } },
        ],
        total: [{ $count: "count" }],
      },
    },
  ]);

  const ids = result.items.map(
    (item) => item._id
  );

  let productQuery = Product.find({
    $and: [
      filters,
      { _id: { $in: ids } },
    ],
  }).populate("category", CATEGORY_FIELDS);

  if (!publicOnly) {
    productQuery =
      productQuery.select("+costPrice");
  }

  const documents = await productQuery;

  const productMap = new Map(
    documents.map((product) => [
      String(product._id),
      product,
    ])
  );

  const products = ids
    .map((id) => productMap.get(String(id)))
    .filter(Boolean)
    .map((product) =>
      publicOnly
        ? formatPublicProduct(product)
        : product.toJSON()
    );

  const total = result.total[0]?.count || 0;

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// ==========================================
// ADMIN: PRODUCT STATISTICS
// ==========================================

export async function getProductStats(
  req,
  res,
  next
) {
  try {
    const [stats] = await Product.aggregate([
      {
        $group: {
          _id: null,

          totalProducts: { $sum: 1 },

          activeProducts: {
            $sum: {
              $cond: ["$isActive", 1, 0],
            },
          },

          inactiveProducts: {
            $sum: {
              $cond: ["$isActive", 0, 1],
            },
          },

          featuredProducts: {
            $sum: {
              $cond: ["$isFeatured", 1, 0],
            },
          },

          outOfStock: {
            $sum: {
              $cond: [
                { $eq: ["$stock", 0] },
                1,
                0,
              ],
            },
          },

          lowStock: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ["$stock", 0] },
                    {
                      $lte: [
                        "$stock",
                        "$lowStockThreshold",
                      ],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      { $project: { _id: 0 } },
    ]);

    return res.status(200).json({
      success: true,
      stats: stats || {
        totalProducts: 0,
        activeProducts: 0,
        inactiveProducts: 0,
        featuredProducts: 0,
        outOfStock: 0,
        lowStock: 0,
      },
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// ADMIN: GET ALL PRODUCTS
// ==========================================

export async function getAdminProducts(
  req,
  res,
  next
) {
  try {
    const result = await getProductList(
      req.query
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// ADMIN: GET SINGLE PRODUCT
// ==========================================

export async function getAdminProduct(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    await product.populate(
      "category",
      CATEGORY_FIELDS
    );

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// ADMIN: CREATE PRODUCT
// ==========================================

export async function createProduct(
  req,
  res,
  next
) {
  try {
    const data = pickProductFields(req.body);

    await validateCategory(data.category);

    const existingSku = await Product.exists({
      sku: data.sku.trim().toUpperCase(),
    });

    if (existingSku) {
      throw httpError(
        409,
        "A product with this SKU already exists."
      );
    }

    const baseSlug =
      generateSlug(data.name) || "product";

    let product;

    // Retry slug conflicts while preserving
    // database-enforced uniqueness.
    for (let attempt = 0; attempt < 5; attempt++) {
      const id = new mongoose.Types.ObjectId();

      const slug =
        attempt === 0
          ? baseSlug
          : `${baseSlug}-${id.toString()}`;

      try {
        product = await Product.create({
          ...data,
          _id: id,
          slug,
        });

        break;
      } catch (error) {
        const duplicateSlug =
          error.code === 11000 &&
          (
            error.keyPattern?.slug ||
            error.keyValue?.slug
          );

        if (!duplicateSlug || attempt === 4) {
          throw error;
        }
      }
    }

    await product.populate(
      "category",
      CATEGORY_FIELDS
    );

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// ADMIN: UPDATE PRODUCT
// ==========================================

export async function updateProduct(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    const data = pickProductFields(req.body);

    if (data.category !== undefined) {
      await validateCategory(data.category);
    }

    if (data.sku !== undefined) {
      const duplicate = await Product.exists({
        sku: data.sku.trim().toUpperCase(),
        _id: { $ne: product._id },
      });

      if (duplicate) {
        throw httpError(
          409,
          "A product with this SKU already exists."
        );
      }
    }

     if (
  Object.prototype.hasOwnProperty.call(
    req.body,
    "images"
  ) &&
  product.images.some(
    (image) => Boolean(image.publicId)
  )
) {
  return res.status(409).json({
    success: false,

    message:
      "Managed images must be updated using the product image management API.",
  });
}

    for (const [field, value] of Object.entries(data)) {
      if (field === "dimensions") {
        product.dimensions = {
          ...product.dimensions?.toObject(),
          ...value,
        };
      } else {
        product.set(field, value);
      }
    }

    await product.save();

    await product.populate(
      "category",
      CATEGORY_FIELDS
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// ADMIN: UPDATE STATUS
// ==========================================

export async function updateProductStatus(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    product.isActive = req.body.isActive;

    await product.save();

    return res.status(200).json({
      success: true,
      message: product.isActive
        ? "Product activated successfully."
        : "Product deactivated successfully.",
      product,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// ADMIN: UPDATE FEATURED STATUS
// ==========================================

export async function updateFeaturedStatus(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    product.isFeatured = req.body.isFeatured;

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Featured status updated.",
      product,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// ADMIN: UPDATE STOCK
// ==========================================

export async function updateProductStock(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    product.stock = req.body.stock;

    if (req.body.lowStockThreshold !== undefined) {
      product.lowStockThreshold =
        req.body.lowStockThreshold;
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product stock updated successfully.",
      product,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// ADMIN: DELETE PRODUCT
// ==========================================

export async function deleteProduct(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    // Prevent deleting published products.
    if (product.isActive) {
      throw httpError(
        409,
        "Deactivate this product before deleting it."
      );
    }

    if (
  product.images.some(
    (image) => Boolean(image.publicId)
  )
) {
  return res.status(409).json({
    success: false,

    message:
      "Remove all Cloudinary-managed images before deleting this product.",
  });
}

    // Managed image deletion is implemented
    // in Stage 6.3.
    if (
      product.images.some(
        (image) => image.publicId
      )
    ) {
      throw httpError(
        409,
        "Remove managed images before deleting this product."
      );
    }

    const result = await Product.deleteOne({
      _id: product._id,
      __v: product.__v,
      isActive: false,
    });

    if (!result.deletedCount) {
      throw httpError(
        409,
        "Product changed. Please reload and try again."
      );
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// PUBLIC: GET PRODUCTS
// ==========================================

export async function getPublicProducts(
  req,
  res,
  next
) {
  try {
    const result = await getProductList(
      req.query,
      true
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// PUBLIC: GET FEATURED PRODUCTS
// ==========================================

export async function getFeaturedProducts(
  req,
  res,
  next
) {
  try {
    const result = await getProductList(
      {
        ...req.query,
        featured: "true",
        limit: req.query.limit || 8,
      },
      true
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ==========================================
// PUBLIC: GET PRODUCT BY SLUG
// ==========================================

export async function getPublicProduct(
  req,
  res,
  next
) {
  try {
    const categories = await getCategoryTree();

    const product = await Product.findOne({
      slug: req.params.slug,
      isActive: true,
      category: {
        $in: getActiveCategoryIds(categories),
      },
    }).populate("category", CATEGORY_FIELDS);

    if (!product) {
      throw httpError(404, "Product not found.");
    }

    return res.status(200).json({
      success: true,
      product: formatPublicProduct(product),
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

function applyRatingFilter(
  filter,
  minRating = 0
) {
  if (minRating > 0) {
    filter.averageRating = {
      $gte: minRating,
    };

    filter.reviewCount = {
      $gt: 0,
    };
  }

  return filter;
}

function getRatingSort(sort) {
  switch (sort) {
    case "rating-high":
      return {
        averageRating: -1,
        reviewCount: -1,
        _id: -1,
      };

    case "most-reviewed":
      return {
        reviewCount: -1,
        averageRating: -1,
        _id: -1,
      };

    default:
      return null;
  }
}

function serializeProductRating(product) {
  const average = Number(
    product.averageRating || 0
  );

  const count = Number(
    product.reviewCount || 0
  );

  return {
    averageRating:
      Number.isFinite(average)
        ? Math.min(5, Math.max(0, average))
        : 0,

    reviewCount:
      Number.isSafeInteger(count) &&
      count >= 0
        ? count
        : 0,

    ratingDistribution:
      Object.fromEntries(
        [1, 2, 3, 4, 5].map((rating) => {
          const value = Number(
            product.ratingDistribution?.[rating] || 0
          );

          return [
            rating,

            Number.isSafeInteger(value) &&
            value >= 0
              ? value
              : 0,
          ];
        })
      ),
  };
}