
import Review from "../models/Review.js";
import Product from "../../catalog/models/Product.js";
import User from "../../auth/models/user.js";
import Category from "../../catalog/models/Category.js";

import {
  moderateReview,
  getProductRatingSummary,
  getReviewEligibility,
  getOwnedReview,
  createCustomerReview,
  updateCustomerReview,
  deleteCustomerReview,
  listAdminReviews,
  findAdminReview,
  getAdminReviewStats,
  moderateReviews,
} from "../services/reviewService.js";

import {
  httpError,
  validateId,
  getPagination,
  paginationResult,
  searchRegex,
  validateEnum,
  validateText,
  allowFields,
} from "../../admin/utils/managementUtils.js";

// --------------------------------------------------
// SORT CONFIGURATION
// --------------------------------------------------

const REVIEW_SORTS = {
  newest: {
    createdAt: -1,
    _id: -1,
  },

  oldest: {
    createdAt: 1,
    _id: 1,
  },

  "highest-rating": {
    rating: -1,
    createdAt: -1,
    _id: -1,
  },

  "lowest-rating": {
    rating: 1,
    createdAt: -1,
    _id: -1,
  },
};

// --------------------------------------------------
// RESPONSE HELPERS
// --------------------------------------------------

function privateResponse(res) {
  res.set(
    "Cache-Control",
    "private, no-store"
  );

  res.vary("Cookie");
}

function sendError(res, error, next) {
  const status =
    error.statusCode || error.status;

  if (
    Number.isInteger(status) &&
    status >= 400 &&
    status < 500
  ) {
    return res.status(status).json({
      success: false,
      code: error.code || "REVIEW_ERROR",
      message: error.message,
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      code: "REVIEW_VALIDATION_FAILED",
      message: "Invalid review data.",
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      code: "REVIEW_ALREADY_EXISTS",
      message:
        "You have already reviewed this product.",
    });
  }

  if (error.name === "VersionError") {
    return res.status(409).json({
      success: false,
      code: "REVIEW_CHANGED",
      message:
        "The review has changed. Refresh and try again.",
    });
  }

  return next(error);
}

function createPagination(
  page,
  limit,
  total
) {
  const totalPages =
    Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,

    hasNextPage:
      page < totalPages,

    hasPreviousPage:
      totalPages > 0 && page > 1,
  };
}

// --------------------------------------------------
// PUBLIC PRODUCT VISIBILITY
// --------------------------------------------------

async function findPublicProduct(
  productId
) {
  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  })
    .select("_id name slug category")
    .lean();

  if (!product) {
    return null;
  }

  // Ensure the product category and its ancestors
  // are active, matching storefront visibility.

  let categoryId = product.category;

  if (!categoryId) {
    return null;
  }

  const visited = new Set();

  while (categoryId) {
    const key = String(categoryId);

    if (visited.has(key)) {
      return null;
    }

    visited.add(key);

    const category =
      await Category.findById(categoryId)
        .select(
          "_id isActive parentCategory"
        )
        .lean();

    if (!category || !category.isActive) {
      return null;
    }

    categoryId =
      category.parentCategory;
  }

  return product;
}

function productNotFound(res) {
  return res.status(404).json({
    success: false,
    code: "PRODUCT_NOT_FOUND",
    message: "Product not found.",
  });
}

// --------------------------------------------------
// SECURE SERIALIZATION
// --------------------------------------------------

function getPublicReviewerName(customer) {
  const name =
    customer?.fullName?.trim();

  if (!name) {
    return "Verified Customer";
  }

  const parts = name.split(/\s+/);

  if (parts.length === 1) {
    return parts[0];
  }

  return (
    `${parts[0]} ` +
    `${parts[parts.length - 1][0]}.`
  );
}

function serializePublicReview(review) {
  return {
    _id: String(review._id),

    rating: review.rating,

    title: review.title || "",

    comment: review.comment,

    isVerifiedPurchase:
      review.isVerifiedPurchase === true,

    reviewer: {
      displayName:
        getPublicReviewerName(
          review.customer
        ),
    },

    isEdited:
      review.isEdited === true,

    createdAt: review.createdAt,

    updatedAt: review.updatedAt,
  };
}

function serializeCustomerReview(review) {
  const product = review.product;

  const populatedProduct =
    product &&
    typeof product.name === "string";

  const order = review.order;

  const populatedOrder =
    order &&
    typeof order.orderNumber === "string";

  const productImage =
    populatedProduct
      ? (
          product.images?.find(
            (image) => image.isPrimary
          )?.url ||
          product.images?.[0]?.url ||
          ""
        )
      : "";

  return {
    _id: String(review._id),

    productId: product
      ? String(product._id || product)
      : null,

    product: populatedProduct
      ? {
          _id: String(product._id),
          name: product.name,
          slug: product.slug,
          image: productImage,
          isActive: product.isActive,
        }
      : null,

    orderId: order
      ? String(order._id || order)
      : null,

    orderNumber: populatedOrder
      ? order.orderNumber
      : null,

    rating: review.rating,

    title: review.title || "",

    comment: review.comment,

    status: review.status,

    isVerifiedPurchase:
      review.isVerifiedPurchase === true,

    rejectionReason:
      review.status === "rejected"
        ? review.rejectionReason || ""
        : "",

    isEdited:
      review.isEdited === true,

    editedAt:
      review.editedAt || null,

    moderatedAt:
      review.moderatedAt || null,

    createdAt: review.createdAt,

    updatedAt: review.updatedAt,
  };
}

const CUSTOMER_REVIEW_POPULATE = [
  {
    path: "product",

    select:
      "_id name slug images isActive",
  },

  {
    path: "order",

    select:
      "_id orderNumber",
  },
];

async function populateCustomerReview(
  review
) {
  await review.populate(
    CUSTOMER_REVIEW_POPULATE
  );

  return serializeCustomerReview(review);
}

// --------------------------------------------------
// GET PUBLIC PRODUCT REVIEWS
// GET /api/products/:productId/reviews
// --------------------------------------------------

export async function getPublicProductReviews(
  req,
  res,
  next
) {
  try {
    const { productId } = req.params;

    const product =
      await findPublicProduct(productId);

    if (!product) {
      return productNotFound(res);
    }

    const {
      page,
      limit,
      rating,
      sort,
    } = req.validatedReviewQuery;

    const filter = {
      product: product._id,

      status: "approved",

      isVerifiedPurchase: true,
    };

    if (rating !== null) {
      filter.rating = rating;
    }

    const [reviews, total] =
      await Promise.all([
        Review.find(filter)
          .select(
            "customer rating title comment " +
            "isVerifiedPurchase isEdited " +
            "createdAt updatedAt"
          )
          .populate({
            path: "customer",
            select: "fullName",
          })
          .sort(REVIEW_SORTS[sort])
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),

        Review.countDocuments(filter),
      ]);

    res.set(
      "Cache-Control",
      "no-store"
    );

    return res.status(200).json({
      success: true,

      product: {
        _id: String(product._id),
        name: product.name,
        slug: product.slug,
      },

      reviews: reviews.map(
        serializePublicReview
      ),

      pagination: createPagination(
        page,
        limit,
        total
      ),

      filters: {
        rating,
        sort,
      },
    });
  } catch (error) {
    return sendError(res, error, next);
  }
}

// --------------------------------------------------
// GET PUBLIC RATING SUMMARY
// GET /api/products/:productId/reviews/summary
// --------------------------------------------------

export async function getPublicReviewSummary(
  req,
  res,
  next
) {
  try {
    const product =
      await findPublicProduct(
        req.params.productId
      );

    if (!product) {
      return productNotFound(res);
    }

    const summary =
      await getProductRatingSummary(
        product._id
      );

    res.set(
      "Cache-Control",
      "no-store"
    );

    return res.status(200).json({
      success: true,

      productId: String(product._id),

      summary,
    });
  } catch (error) {
    return sendError(res, error, next);
  }
}

// --------------------------------------------------
// CHECK REVIEW ELIGIBILITY
// GET /api/reviews/eligibility/:productId
// --------------------------------------------------

export async function checkReviewEligibility(
  req,
  res,
  next
) {
  try {
    privateResponse(res);

    const eligibility =
      await getReviewEligibility({
        customerId: req.user._id,

        productId: req.params.productId,

        orderId:
          req.validatedEligibility.orderId,
      });

    const existingReview =
      eligibility.existingReview;

    const purchase =
      eligibility.verifiedPurchase;

    return res.status(200).json({
      success: true,

      eligibility: {
        eligible: eligibility.eligible,

        code: eligibility.code,

        message: eligibility.message,

        existingReview: existingReview
          ? {
              _id: String(
                existingReview._id
              ),

              rating:
                existingReview.rating,

              status:
                existingReview.status,

              createdAt:
                existingReview.createdAt,

              updatedAt:
                existingReview.updatedAt,
            }
          : null,

        verifiedPurchase: purchase
          ? {
              orderId: String(
                purchase.orderId
              ),

              orderNumber:
                purchase.orderNumber,

              deliveredAt:
                purchase.deliveredAt,
            }
          : null,
      },
    });
  } catch (error) {
    return sendError(res, error, next);
  }
}

// --------------------------------------------------
// GET CUSTOMER REVIEW HISTORY
// GET /api/reviews/me
// --------------------------------------------------

export async function getCustomerReviews(
  req,
  res,
  next
) {
  try {
    privateResponse(res);

    const {
      page,
      limit,
      rating,
      sort,
      status,
    } = req.validatedReviewQuery;

    const filter = {
      customer: req.user._id,
    };

    if (rating !== null) {
      filter.rating = rating;
    }

    if (status !== "all") {
      filter.status = status;
    }

    const [reviews, total] =
      await Promise.all([
        Review.find(filter)
          .populate(
            CUSTOMER_REVIEW_POPULATE
          )
          .sort(REVIEW_SORTS[sort])
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),

        Review.countDocuments(filter),
      ]);

    return res.status(200).json({
      success: true,

      reviews: reviews.map(
        serializeCustomerReview
      ),

      pagination: createPagination(
        page,
        limit,
        total
      ),

      filters: {
        rating,
        sort,
        status,
      },
    });
  } catch (error) {
    return sendError(res, error, next);
  }
}

// --------------------------------------------------
// GET OWNED REVIEW
// GET /api/reviews/:id
// --------------------------------------------------

export async function getCustomerReviewById(
  req,
  res,
  next
) {
  try {
    privateResponse(res);

    const review =
      await getOwnedReview({
        customerId: req.user._id,

        reviewId: req.params.id,
      });

    const result =
      await populateCustomerReview(
        review
      );

    return res.status(200).json({
      success: true,
      review: result,
    });
  } catch (error) {
    return sendError(res, error, next);
  }
}

// --------------------------------------------------
// CREATE CUSTOMER REVIEW
// POST /api/reviews
// --------------------------------------------------

export async function createReview(
  req,
  res,
  next
) {
  try {
    privateResponse(res);

    const {
      productId,
      orderId,
      input,
    } = req.validatedReview;

    const review =
      await createCustomerReview({
        customerId: req.user._id,
        productId,
        orderId,
        input,
      });

    const result =
      await populateCustomerReview(
        review
      );

    return res.status(201).json({
      success: true,

      message:
        "Review submitted successfully. " +
        "It is awaiting moderation.",

      review: result,
    });
  } catch (error) {
    return sendError(res, error, next);
  }
}

// --------------------------------------------------
// UPDATE CUSTOMER REVIEW
// PATCH /api/reviews/:id
// --------------------------------------------------

export async function updateReview(
  req,
  res,
  next
) {
  try {
    privateResponse(res);

    const review =
      await updateCustomerReview({
        customerId: req.user._id,

        reviewId: req.params.id,

        input: req.validatedReview,
      });

    const result =
      await populateCustomerReview(
        review
      );

    return res.status(200).json({
      success: true,

      message:
        review.status === "pending"
          ? "Review updated. Awaiting moderation."
          : "Review saved successfully.",

      review: result,
    });
  } catch (error) {
    return sendError(res, error, next);
  }
}

// --------------------------------------------------
// DELETE CUSTOMER REVIEW
// DELETE /api/reviews/:id
// --------------------------------------------------

export async function deleteReview(
  req,
  res,
  next
) {
  try {
    privateResponse(res);

    const result =
      await deleteCustomerReview({
        customerId: req.user._id,

        reviewId: req.params.id,
      });

    return res.status(200).json({
      success: true,

      message:
        "Review deleted successfully.",

      reviewId:
        String(result.reviewId),

      productId:
        String(result.productId),

      deleted: true,
    });
  } catch (error) {
    return sendError(res, error, next);
  }
}
export async function getReviews(req, res) {
  const { page, limit, skip } =
    getPagination(req.query);

  const filter = {};
  const search = searchRegex(req.query.search);

  if (search) {
    const [products, customers] =
      await Promise.all([
        Product.find({
          name: search,
        }).select("_id"),

        User.find({
          role: "customer",
          fullName: search,
        }).select("_id"),
      ]);

    filter.$or = [
      { title: search },
      { comment: search },
      {
        product: {
          $in: products.map((p) => p._id),
        },
      },
      {
        customer: {
          $in: customers.map((c) => c._id),
        },
      },
    ];
  }

  if (
    req.query.status &&
    req.query.status !== "all"
  ) {
    filter.status = validateEnum(
      req.query.status,
      ["pending", "approved", "rejected"],
      "review status"
    );
  }

  if (
    req.query.rating &&
    req.query.rating !== "all"
  ) {
    const rating = Number(req.query.rating);

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      throw httpError(400, "Invalid rating.");
    }

    filter.rating = rating;
  }

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("product", "name slug")
      .populate(
        "customer",
        "fullName email avatar"
      )
      .populate("moderatedBy", "fullName")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),

    Review.countDocuments(filter),
  ]);

  res.json({
    success: true,
    reviews,
    pagination: paginationResult(
      page,
      limit,
      total
    ),
  });
}

export async function getReviewStats(req, res) {
  const [groups, averages] =
    await Promise.all([
      Review.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Review.aggregate([
        { $match: { status: "approved" } },

        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
          },
        },
      ]),
    ]);

  const stats = {
    totalReviews: 0,
    pending: 0,
    approved: 0,
    rejected: 0,

    averageRating: Number(
      (averages[0]?.averageRating || 0)
        .toFixed(1)
    ),
  };

  groups.forEach((group) => {
    stats[group._id] = group.count;
    stats.totalReviews += group.count;
  });

  res.json({ success: true, stats });
}

export async function updateReviewStatus(
  req,
  res,
  next
) {
  try {
    const {
      status,
      reason,
    } = req.body;

    const review = await moderateReview({
      adminId: req.user._id,

      reviewId: req.params.id,

      status,

      reason:
        reason ??
        req.body.rejectionReason ??
        "",
    });

    return res.status(200).json({
      success: true,

      message:
        "Review status updated successfully.",

      review,
    });
  } catch (error) {
    return next(error);
  }
}

function setAdminReviewHeaders(res) {
  res.set(
    "Cache-Control",
    "private, no-store"
  );

  res.vary("Cookie");
}

function handleAdminReviewError(
  error,
  res,
  next
) {
  if (
    [400, 403, 404, 409].includes(
      error.status
    )
  ) {
    return res.status(error.status).json({
      success: false,

      code:
        error.code ||
        "REVIEW_OPERATION_FAILED",

      message: error.message,
    });
  }

  if (error.name === "VersionError") {
    return res.status(409).json({
      success: false,

      code: "REVIEW_CHANGED",

      message:
        "This review has changed. Refresh and try again.",
    });
  }

  return next(error);
}

// GET /api/admin/reviews

export async function getAdminReviews(
  req,
  res,
  next
) {
  try {
    setAdminReviewHeaders(res);

    const result = await listAdminReviews(
      req.validatedAdminReviewQuery
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleAdminReviewError(
      error,
      res,
      next
    );
  }
}

// GET /api/admin/reviews/stats

export async function getReviewModerationStats(
  req,
  res,
  next
) {
  try {
    setAdminReviewHeaders(res);

    const stats =
      await getAdminReviewStats();

    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    return handleAdminReviewError(
      error,
      res,
      next
    );
  }
}

// GET /api/admin/reviews/:id

export async function getAdminReviewById(
  req,
  res,
  next
) {
  try {
    setAdminReviewHeaders(res);

    const review =
      await findAdminReview(req.params.id);

    return res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    return handleAdminReviewError(
      error,
      res,
      next
    );
  }
}

// PATCH /api/admin/reviews/:id/status

export async function updateAdminReviewStatus(
  req,
  res,
  next
) {
  try {
    setAdminReviewHeaders(res);

    const result = await moderateReviews({
      reviewIds: [req.params.id],

      ...req.validatedModeration,

      moderatorId: req.user._id,
    });

    return res.status(200).json({
      success: true,

      message: result.modifiedCount
        ? "Review moderated successfully."
        : "Review already has the requested status.",

      ...result,
    });
  } catch (error) {
    return handleAdminReviewError(
      error,
      res,
      next
    );
  }
}

// PATCH /api/admin/reviews/bulk-status

export async function bulkUpdateAdminReviews(
  req,
  res,
  next
) {
  try {
    setAdminReviewHeaders(res);

    const result = await moderateReviews({
      reviewIds: req.validatedReviewIds,

      ...req.validatedModeration,

      moderatorId: req.user._id,
    });

    return res.status(200).json({
      success: true,

      message:
        `${result.modifiedCount} review(s) updated successfully.`,

      ...result,
    });
  } catch (error) {
    return handleAdminReviewError(
      error,
      res,
      next
    );
  }
}
