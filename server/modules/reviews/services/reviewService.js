import mongoose from "mongoose";

import Review, {
  MAX_REVIEW_TITLE_LENGTH,
  MAX_REVIEW_COMMENT_LENGTH,
} from "../models/Review.js";

import Order from "../../orders/models/Order.js";
import Product from "../../catalog/models/Product.js";
import User from "../../auth/models/user.js";

import {
  queueReviewSubmitted,
  queueReviewModerated,
} from "../../notifications/services/notificationEventService.js";

// --------------------------------------------------
// ERROR HELPER
// --------------------------------------------------

function reviewError(status, code, message) {
  const error = new Error(message);

  error.status = status;
  error.statusCode = status;
  error.code = code;

  return error;
}

// --------------------------------------------------
// OBJECT ID VALIDATION
// --------------------------------------------------

function validateObjectId(value, fieldName) {
  if (
    !mongoose.isObjectIdOrHexString(value)
  ) {
    throw reviewError(
      400,
      "INVALID_ID",
      `Invalid ${fieldName}.`
    );
  }

  return new mongoose.Types.ObjectId(value);
}

// --------------------------------------------------
// CUSTOMER VALIDATION
// --------------------------------------------------

async function requireCustomer(customerId) {
  const id = validateObjectId(
    customerId,
    "customer ID"
  );

  const customer = await User.findOne({
    _id: id,
    role: "customer",
    isActive: true,
  })
    .select("_id")
    .lean();

  if (!customer) {
    throw reviewError(
      403,
      "CUSTOMER_NOT_AVAILABLE",
      "An active customer account is required."
    );
  }

  return customer;
}

// --------------------------------------------------
// REVIEW INPUT VALIDATION
// --------------------------------------------------

export function validateReviewInput(
  input,
  { partial = false } = {}
) {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input)
  ) {
    throw reviewError(
      400,
      "INVALID_REVIEW",
      "Invalid review data."
    );
  }

  const allowedFields = [
    "rating",
    "title",
    "comment",
  ];

  for (const field of Object.keys(input)) {
    if (!allowedFields.includes(field)) {
      throw reviewError(
        400,
        "INVALID_REVIEW_FIELD",
        `Field '${field}' is not allowed.`
      );
    }
  }

  const result = {};

  // Rating validation
  if (!partial || "rating" in input) {
    if (
      typeof input.rating !== "number" ||
      !Number.isInteger(input.rating) ||
      input.rating < 1 ||
      input.rating > 5
    ) {
      throw reviewError(
        400,
        "INVALID_RATING",
        "Rating must be an integer between 1 and 5."
      );
    }

    result.rating = input.rating;
  }

  // Title validation
  if ("title" in input) {
    if (typeof input.title !== "string") {
      throw reviewError(
        400,
        "INVALID_REVIEW_TITLE",
        "Review title must be text."
      );
    }

    const title = input.title.trim();

    if (
      title.length >
      MAX_REVIEW_TITLE_LENGTH
    ) {
      throw reviewError(
        400,
        "INVALID_REVIEW_TITLE",
        `Title cannot exceed ${MAX_REVIEW_TITLE_LENGTH} characters.`
      );
    }

    result.title = title;
  }

  // Comment validation
  if (!partial || "comment" in input) {
    if (typeof input.comment !== "string") {
      throw reviewError(
        400,
        "INVALID_REVIEW_COMMENT",
        "Review comment must be text."
      );
    }

    const comment = input.comment.trim();

    if (
      comment.length < 10 ||
      comment.length >
        MAX_REVIEW_COMMENT_LENGTH
    ) {
      throw reviewError(
        400,
        "INVALID_REVIEW_COMMENT",
        `Comment must contain between 10 and ${MAX_REVIEW_COMMENT_LENGTH} characters.`
      );
    }

    result.comment = comment;
  }

  if (
    partial &&
    Object.keys(result).length === 0
  ) {
    throw reviewError(
      400,
      "EMPTY_REVIEW_UPDATE",
      "Provide at least one field to update."
    );
  }

  return result;
}

// --------------------------------------------------
// VERIFIED PURCHASE
// --------------------------------------------------

export async function findVerifiedPurchase({
  customerId,
  productId,
  orderId = null,
}) {
  const customer = validateObjectId(
    customerId,
    "customer ID"
  );

  const product = validateObjectId(
    productId,
    "product ID"
  );

  const filter = {
    customer,

    orderStatus: "delivered",

    "items.product": product,
  };

  if (orderId !== null) {
    filter._id = validateObjectId(
      orderId,
      "order ID"
    );
  }

  const order = await Order.findOne(filter)
    .sort({
      "shipping.deliveredAt": -1,
      createdAt: -1,
      _id: -1,
    })
    .select(
      "_id orderNumber orderStatus shipping.deliveredAt"
    )
    .lean();

  return order;
}

// --------------------------------------------------
// REVIEW ELIGIBILITY
// --------------------------------------------------

export async function getReviewEligibility({
  customerId,
  productId,
  orderId = null,
}) {
  const customer = await requireCustomer(
    customerId
  );

  const productObjectId = validateObjectId(
    productId,
    "product ID"
  );

  const product = await Product.findById(
    productObjectId
  )
    .select("_id name isActive")
    .lean();

  if (!product) {
    return {
      eligible: false,
      code: "PRODUCT_NOT_FOUND",
      message: "Product not found.",
      existingReview: null,
      verifiedPurchase: null,
    };
  }

  const existingReview =
    await Review.findOne({
      customer: customer._id,
      product: productObjectId,
    })
      .select(
        "_id rating status createdAt updatedAt"
      )
      .lean();

  if (existingReview) {
    return {
      eligible: false,
      code: "REVIEW_ALREADY_EXISTS",
      message:
        "You have already reviewed this product.",
      existingReview,
      verifiedPurchase: null,
    };
  }

  if (!product.isActive) {
    return {
      eligible: false,
      code: "PRODUCT_NOT_AVAILABLE",
      message:
        "This product is no longer available for new reviews.",
      existingReview: null,
      verifiedPurchase: null,
    };
  }

  const order = await findVerifiedPurchase({
    customerId: customer._id,
    productId: productObjectId,
    orderId,
  });

  if (!order) {
    return {
      eligible: false,
      code: "VERIFIED_PURCHASE_REQUIRED",
      message:
        "You can only review products you have purchased and received.",
      existingReview: null,
      verifiedPurchase: null,
    };
  }

  return {
    eligible: true,
    code: "REVIEW_ELIGIBLE",
    message: "You can review this product.",

    existingReview: null,

    verifiedPurchase: {
      orderId: order._id,
      orderNumber: order.orderNumber,
      deliveredAt:
        order.shipping?.deliveredAt || null,
    },
  };
}

// --------------------------------------------------
// CREATE REVIEW
// --------------------------------------------------

export async function createCustomerReview({
  customerId,
  productId,
  orderId = null,
  input,
}) {
  const validatedInput =
    validateReviewInput(input);

  const eligibility =
    await getReviewEligibility({
      customerId,
      productId,
      orderId,
    });

  if (!eligibility.eligible) {
    const statusMap = {
      PRODUCT_NOT_FOUND: 404,
      PRODUCT_NOT_AVAILABLE: 409,
      REVIEW_ALREADY_EXISTS: 409,
      VERIFIED_PURCHASE_REQUIRED: 403,
    };

    throw reviewError(
      statusMap[eligibility.code] || 400,
      eligibility.code,
      eligibility.message
    );
  }

  const session =
    await mongoose.startSession();

  try {
    let review;

    await session.withTransaction(async () => {
      const reviews = await Review.create(
        [
          {
            customer: customerId,

            product: productId,

            order:
              eligibility.verifiedPurchase.orderId,

            ...validatedInput,

            isVerifiedPurchase: true,

            status: "pending",
          },
        ],
        { session }
      );

      review = reviews[0];

      const product =
        await Product.findById(productId)
          .session(session);

      await queueReviewSubmitted(
        review,
        product,
        session
      );
    });

    return review;
  } catch (error) {
    // The unique index protects against concurrent
    // submissions that both pass eligibility checks.
    if (error.code === 11000) {
      throw reviewError(
        409,
        "REVIEW_ALREADY_EXISTS",
        "You have already reviewed this product."
      );
    }
    throw error;
  } finally {
    await session.endSession();
  }
}

// --------------------------------------------------
// REVIEW OWNERSHIP
// --------------------------------------------------

export async function getOwnedReview({
  customerId,
  reviewId,
}) {
  const customer = await requireCustomer(
    customerId
  );

  const id = validateObjectId(
    reviewId,
    "review ID"
  );

  const review = await Review.findOne({
    _id: id,
    customer: customer._id,
  });

  if (!review) {
    throw reviewError(
      404,
      "REVIEW_NOT_FOUND",
      "Review not found."
    );
  }

  return review;
}

// --------------------------------------------------
// UPDATE REVIEW
// --------------------------------------------------

export async function updateCustomerReview({
  customerId,
  reviewId,
  input,
}) {
  const validatedInput =
    validateReviewInput(input, {
      partial: true,
    });

  const review = await getOwnedReview({
    customerId,
    reviewId,
  });

  const changedFields =
    Object.entries(validatedInput).filter(
      ([field, value]) =>
        review[field] !== value
    );

  // An unchanged submission does not reset moderation.
  if (changedFields.length === 0) {
    return review;
  }

  for (const [field, value] of changedFields) {
    review[field] = value;
  }

  review.isEdited = true;
  review.editedAt = new Date();

  review.resetModeration();

  const session =
    await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      await review.save({ session });

      const product =
        await Product.findById(review.product)
          .session(session);

      await queueReviewSubmitted(
        review,
        product,
        session
      );
    });

    return review;
  } catch (error) {
    if (error.name === "VersionError") {
      throw reviewError(
        409,
        "REVIEW_CHANGED",
        "The review has changed. Refresh and try again."
      );
    }
    throw error;
  } finally {
    await session.endSession();
  }
}

// --------------------------------------------------
// DELETE REVIEW
// --------------------------------------------------

export async function deleteCustomerReview({
  customerId,
  reviewId,
}) {
  const review = await getOwnedReview({
    customerId,
    reviewId,
  });

  const result = await Review.deleteOne({
    _id: review._id,

    customer: review.customer,

    __v: review.__v,
  });

  if (result.deletedCount !== 1) {
    throw reviewError(
      409,
      "REVIEW_CHANGED",
      "The review has changed. Refresh and try again."
    );
  }

  return {
    reviewId: review._id,
    productId: review.product,
    deleted: true,
  };
}

// --------------------------------------------------
// ADMIN MODERATION
// --------------------------------------------------

export async function moderateReview({
  adminId,
  reviewId,
  status,
  reason = "",
}) {
  const moderatorId = validateObjectId(
    adminId,
    "admin ID"
  );

  const id = validateObjectId(
    reviewId,
    "review ID"
  );

  const admin = await User.findOne({
    _id: moderatorId,
    role: "admin",
    isActive: true,
  })
    .select("_id")
    .lean();

  if (!admin) {
    throw reviewError(
      403,
      "ADMIN_REQUIRED",
      "Administrator access is required."
    );
  }

  if (
    !["pending", "approved", "rejected"]
      .includes(status)
  ) {
    throw reviewError(
      400,
      "INVALID_REVIEW_STATUS",
      "Invalid moderation status."
    );
  }

  if (
    status === "rejected" &&
    (
      typeof reason !== "string" ||
      !reason.trim() ||
      reason.trim().length > 500
    )
  ) {
    throw reviewError(
      400,
      "INVALID_REJECTION_REASON",
      "A rejection reason of up to 500 characters is required."
    );
  }

  const session =
    await mongoose.startSession();

  try {
    let review;

    await session.withTransaction(async () => {
      review = await Review.findById(id)
        .session(session);

      if (!review) {
        throw reviewError(
          404,
          "REVIEW_NOT_FOUND",
          "Review not found."
        );
      }

      const previousStatus =
        review.status;

      if (status === "approved") {
        review.approve(admin._id);
      } else if (status === "rejected") {
        review.reject(admin._id, reason.trim());
      } else {
        review.resetModeration();
      }

      await review.save({ session });

      await lockProductRating(
        review.product,
        session
      );

      await recalculateProductRating(
        review.product,
        session
      );

      const product =
        await Product.findById(review.product)
          .session(session);

      if (
        previousStatus !== review.status &&
        ["approved", "rejected"].includes(
          review.status
        )
      ) {
        await queueReviewModerated(
          review,
          product,
          previousStatus,
          session
        );
      }
    });

    return review;
  } catch (error) {
    if (error.name === "VersionError") {
      throw reviewError(
        409,
        "REVIEW_CHANGED",
        "The review has changed. Refresh and try again."
      );
    }
    throw error;
  } finally {
    await session.endSession();
  }
}

// --------------------------------------------------
// PRODUCT RATING AGGREGATION
// --------------------------------------------------

export async function getProductRatingSummary(
  productId
) {
  const id = validateObjectId(
    productId,
    "product ID"
  );

  const results = await Review.aggregate([
    {
      $match: {
        product: id,
        status: "approved",
        isVerifiedPurchase: true,
      },
    },

    {
      $group: {
        _id: "$rating",
        count: { $sum: 1 },
      },
    },

    {
      $sort: {
        _id: -1,
      },
    },
  ]);

  const distribution = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  let totalReviews = 0;
  let totalRating = 0;

  for (const entry of results) {
    distribution[entry._id] = entry.count;

    totalReviews += entry.count;

    totalRating +=
      entry._id * entry.count;
  }

  const averageRating =
    totalReviews > 0
      ? Number(
          (totalRating / totalReviews)
            .toFixed(1)
        )
      : 0;

  const ratingDistribution = [
    5, 4, 3, 2, 1,
  ].map((rating) => ({
    rating,

    count: distribution[rating],

    percentage:
      totalReviews > 0
        ? Number(
            (
              distribution[rating] /
              totalReviews *
              100
            ).toFixed(1)
          )
        : 0,
  }));

  return {
    averageRating,
    totalReviews,
    ratingDistribution,
  };
}

// ORDER REVIEW ELIGIBILITY

function orderReviewError(status, code, message) {
  const error = new Error(message);

  error.status = status;
  error.code = code;

  return error;
}

// SAFE CUSTOMER REVIEW SERIALIZATION

function serializeOrderReview(review) {
  if (!review) return null;

  return {
    _id: String(review._id),

    productId: String(
      review.product?._id || review.product
    ),

    rating: review.rating,

    title: review.title || "",

    comment: review.comment || "",

    status: review.status,

    isVerifiedPurchase:
      review.isVerifiedPurchase === true,

    rejectionReason:
      review.status === "rejected"
        ? review.rejectionReason || ""
        : "",

    createdAt: review.createdAt,

    updatedAt: review.updatedAt,
  };
}

// CONTROL DATABASE REQUEST CONCURRENCY

async function mapWithConcurrency(
  items,
  concurrency,
  callback
) {
  const results = new Array(items.length);

  let index = 0;

  async function worker() {
    while (index < items.length) {
      const currentIndex = index++;

      results[currentIndex] = await callback(
        items[currentIndex],
        currentIndex
      );
    }
  }

  await Promise.all(
    Array.from(
      {
        length: Math.min(
          concurrency,
          items.length
        ),
      },
      () => worker()
    )
  );

  return results;
}

// GET REVIEW ELIGIBILITY FOR AN ENTIRE ORDER

export async function getOrderReviewEligibility({
  customerId,
  orderId,
}) {
  if (
    !mongoose.isValidObjectId(customerId) ||
    !mongoose.isValidObjectId(orderId)
  ) {
    throw orderReviewError(
      400,
      "INVALID_ORDER_ID",
      "Invalid order identifier."
    );
  }

  // Always restrict the query to the
  // authenticated customer.

  const order = await Order.findOne({
    _id: orderId,
    customer: customerId,
  })
    .select(
      "_id orderNumber orderStatus items.product items.name items.slug items.image"
    )
    .lean();

  if (!order) {
    throw orderReviewError(
      404,
      "ORDER_NOT_FOUND",
      "Order not found."
    );
  }

  // Prevent duplicate eligibility checks
  // for the same product.

  const products = new Map();

  for (const item of order.items || []) {
    if (!item.product) continue;

    const productId = String(item.product);

    if (!products.has(productId)) {
      products.set(productId, {
        productId,
        name: item.name,
        slug: item.slug,
        image: item.image,
      });
    }
  }

  const orderProducts = [...products.values()];

  // Non-delivered orders cannot be used
  // as verified purchase evidence.

  if (order.orderStatus !== "delivered") {
    return {
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      orderStatus: order.orderStatus,
      totalProducts: orderProducts.length,
      eligibleCount: 0,
      reviewedCount: 0,

      items: orderProducts.map((product) => ({
        ...product,

        eligible: false,

        code: "ORDER_NOT_DELIVERED",

        message:
          "You can review this product after delivery.",

        existingReview: null,

        verifiedPurchase: null,
      })),
    };
  }

  // Find existing reviews across ALL orders.
  // Review uniqueness is customer + product,
  // not customer + order + product.

  const existingReviews = await Review.find({
    customer: customerId,

    product: {
      $in: orderProducts.map(
        (product) => product.productId
      ),
    },
  })
    .select(
      "_id product rating title comment status isVerifiedPurchase rejectionReason createdAt updatedAt"
    )
    .lean();

  const reviewsByProduct = new Map(
    existingReviews.map((review) => [
      String(review.product),
      review,
    ])
  );

  // Reuse the existing review service rules
  // instead of duplicating purchase validation.

  const items = await mapWithConcurrency(
    orderProducts,
    5,

    async (product) => {
      const existingReview =
        reviewsByProduct.get(product.productId);

      if (existingReview) {
        return {
          ...product,

          eligible: false,

          code: "REVIEW_ALREADY_EXISTS",

          message:
            "You have already reviewed this product.",

          existingReview:
            serializeOrderReview(existingReview),

          verifiedPurchase: null,
        };
      }

      const eligibility =
        await getReviewEligibility({
          customerId,
          productId: product.productId,
          orderId: String(order._id),
        });

      return {
        ...product,

        eligible: eligibility.eligible === true,

        code: eligibility.code || null,

        message: eligibility.message || "",

        existingReview:
          serializeOrderReview(
            eligibility.existingReview
          ),

        verifiedPurchase:
          eligibility.eligible === true
            ? {
                orderId: String(order._id),
                orderNumber: order.orderNumber,
              }
            : null,
      };
    }
  );

  return {
    orderId: String(order._id),

    orderNumber: order.orderNumber,

    orderStatus: order.orderStatus,

    totalProducts: items.length,

    eligibleCount: items.filter(
      (item) => item.eligible
    ).length,

    reviewedCount: items.filter(
      (item) => item.existingReview
    ).length,

    items,
  };
}

// ADMIN REVIEW MANAGEMENT

function adminReviewError(status, code, message) {
  const error = new Error(message);

  error.status = status;
  error.code = code;

  return error;
}

function escapeAdminReviewRegex(value) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}

// SAFE ADMIN REVIEW RESPONSE

function serializeAdminReview(review) {
  return {
    _id: String(review._id),

    rating: review.rating,

    title: review.title || "",

    comment: review.comment || "",

    status: review.status,

    isVerifiedPurchase:
      review.isVerifiedPurchase === true,

    rejectionReason:
      review.rejectionReason || "",

    customer: review.customer?._id
      ? {
          _id: String(review.customer._id),
          fullName: review.customer.fullName,
          email: review.customer.email,
        }
      : null,

    product: review.product?._id
      ? {
          _id: String(review.product._id),
          name: review.product.name,
          slug: review.product.slug,
          sku: review.product.sku,
          image:
            review.product.images?.find(
              (image) => image.isPrimary
            )?.url ||
            review.product.images?.[0]?.url ||
            "",
        }
      : null,

    moderatedBy: review.moderatedBy?._id
      ? {
          _id: String(review.moderatedBy._id),
          fullName: review.moderatedBy.fullName,
        }
      : null,

    moderatedAt: review.moderatedAt || null,

    createdAt: review.createdAt,

    updatedAt: review.updatedAt,
  };
}

// ADMIN REVIEW STATISTICS

export async function getAdminReviewStats() {
  const groups = await Review.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const stats = {
    totalReviews: 0,
    pendingReviews: 0,
    approvedReviews: 0,
    rejectedReviews: 0,
  };

  for (const group of groups) {
    stats.totalReviews += group.count;

    if (group._id === "pending") {
      stats.pendingReviews = group.count;
    }

    if (group._id === "approved") {
      stats.approvedReviews = group.count;
    }

    if (group._id === "rejected") {
      stats.rejectedReviews = group.count;
    }
  }

  return stats;
}

// ADMIN REVIEW LIST

export async function listAdminReviews({
  page = 1,
  limit = 10,
  search = "",
  status = "all",
  rating = "all",
  sort = "newest",
}) {
  const filter = {};

  if (status !== "all") {
    filter.status = status;
  }

  if (rating !== "all") {
    filter.rating = Number(rating);
  }

  if (search) {
    const pattern = new RegExp(
      escapeAdminReviewRegex(search),
      "i"
    );

    const [customers, products] =
      await Promise.all([
        User.find({
          $or: [
            { fullName: pattern },
            { email: pattern },
          ],
        })
          .select("_id")
          .lean(),

        Product.find({
          $or: [
            { name: pattern },
            { sku: pattern },
          ],
        })
          .select("_id")
          .lean(),
      ]);

    filter.$or = [
      { title: pattern },

      { comment: pattern },

      {
        customer: {
          $in: customers.map(
            (customer) => customer._id
          ),
        },
      },

      {
        product: {
          $in: products.map(
            (product) => product._id
          ),
        },
      },
    ];
  }

  const sortOptions = {
    newest: {
      createdAt: -1,
      _id: -1,
    },

    oldest: {
      createdAt: 1,
      _id: 1,
    },

    "rating-high": {
      rating: -1,
      createdAt: -1,
      _id: -1,
    },

    "rating-low": {
      rating: 1,
      createdAt: -1,
      _id: -1,
    },
  };

  const [reviews, total, stats] =
    await Promise.all([
      Review.find(filter)
        .select(
          "customer product rating title comment status isVerifiedPurchase rejectionReason moderatedBy moderatedAt createdAt updatedAt"
        )
        .populate(
          "customer",
          "fullName email"
        )
        .populate(
          "product",
          "name slug sku images"
        )
        .populate(
          "moderatedBy",
          "fullName"
        )
        .sort(sortOptions[sort])
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Review.countDocuments(filter),

      getAdminReviewStats(),
    ]);

  const totalPages = Math.ceil(
    total / limit
  );

  return {
    reviews: reviews.map(
      serializeAdminReview
    ),

    stats,

    pagination: {
      page,
      limit,
      total,
      totalPages,

      hasNextPage:
        page < totalPages,

      hasPreviousPage:
        page > 1,
    },
  };
}

// ADMIN REVIEW DETAILS

export async function findAdminReview(reviewId) {
  const review = await Review.findById(reviewId)
    .populate("customer", "fullName email")
    .populate("product", "name slug sku images")
    .populate("moderatedBy", "fullName")
    .populate(
      "moderationHistory.moderator",
      "fullName"
    )
    .lean();

  if (!review) {
    throw adminReviewError(
      404,
      "REVIEW_NOT_FOUND",
      "Review not found."
    );
  }

  return {
    ...serializeAdminReview(review),

    moderationHistory:
      (review.moderationHistory || []).map(
        (entry) => ({
          previousStatus: entry.previousStatus,

          status: entry.status,

          reason: entry.reason || "",

          moderatedAt: entry.moderatedAt,

          moderator: entry.moderator?._id
            ? {
                _id: String(entry.moderator._id),
                fullName:
                  entry.moderator.fullName,
              }
            : null,
        })
      ),
  };
}

// ACQUIRE PRODUCT RATING WRITE LOCK
//
// Every operation that changes rating statistics
// must acquire this lock inside its transaction.

export async function lockProductRating(
  productId,
  session
) {
  if (!session?.inTransaction()) {
    throw new Error(
      "Product rating lock requires an active transaction."
    );
  }

  const product =
    await Product.findOneAndUpdate(
      { _id: productId },

      {
        $inc: {
          ratingRevision: 1,
        },
      },

      {
        session,
        returnDocument: "after",
      }
    ).select("_id");

  if (!product) {
    throw adminReviewError(
      409,
      "PRODUCT_NOT_FOUND",
      "The reviewed product no longer exists."
    );
  }
}

// RECALCULATE APPROVED PRODUCT RATINGS

export async function recalculateProductRating(
  productId,
  session
) {
  if (!session?.inTransaction()) {
    throw new Error(
      "Rating recalculation requires an active transaction."
    );
  }

  const groups = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(
          String(productId)
        ),

        status: "approved",

        isVerifiedPurchase: true,
      },
    },

    {
      $group: {
        _id: "$rating",
        count: { $sum: 1 },
      },
    },
  ]).session(session);

  const ratingDistribution = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let reviewCount = 0;

  let totalRating = 0;

  for (const group of groups) {
    const rating = Number(group._id);

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      throw new Error(
        "Invalid rating found in approved reviews."
      );
    }

    ratingDistribution[rating] =
      group.count;

    reviewCount += group.count;

    totalRating += rating * group.count;
  }

  const averageRating = reviewCount
    ? Number(
        (totalRating / reviewCount).toFixed(2)
      )
    : 0;

  const result = await Product.updateOne(
    { _id: productId },

    {
      $set: {
        averageRating,
        reviewCount,
        ratingDistribution,
      },
    },

    { session }
  );

  if (result.matchedCount !== 1) {
    throw adminReviewError(
      409,
      "PRODUCT_NOT_FOUND",
      "Unable to update product rating."
    );
  }

  return {
    productId: String(productId),
    averageRating,
    reviewCount,
    ratingDistribution,
  };
}

// INDIVIDUAL AND BULK MODERATION

export async function moderateReviews({
  reviewIds,
  status,
  reason = "",
  moderatorId,
}) {
  if (
    !Array.isArray(reviewIds) ||
    reviewIds.length < 1 ||
    reviewIds.length > 50 ||
    !reviewIds.every(
      (id) => /^[a-f0-9]{24}$/i.test(String(id))
    )
  ) {
    throw adminReviewError(
      400,
      "INVALID_REVIEW_IDS",
      "Select between 1 and 50 valid reviews."
    );
  }

  if (
    !["approved", "rejected"].includes(status)
  ) {
    throw adminReviewError(
      400,
      "INVALID_MODERATION_STATUS",
      "Invalid moderation status."
    );
  }

  if (typeof reason !== "string") {
    throw adminReviewError(
      400,
      "INVALID_REJECTION_REASON",
      "Invalid rejection reason."
    );
  }

  const cleanReason =
    status === "rejected"
      ? reason.trim()
      : "";

  if (
    status === "rejected" &&
    (
      cleanReason.length < 5 ||
      cleanReason.length > 500
    )
  ) {
    throw adminReviewError(
      400,
      "INVALID_REJECTION_REASON",
      "Rejection reason must contain 5–500 characters."
    );
  }

  const uniqueIds = [
    ...new Set(
      reviewIds.map(
        (id) => String(id).toLowerCase()
      )
    ),
  ];

  const session =
    await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        const moderator =
          await User.findOne({
            _id: moderatorId,
            role: "admin",
            isActive: true,
          })
            .select("_id")
            .session(session);

        if (!moderator) {
          throw adminReviewError(
            403,
            "MODERATION_FORBIDDEN",
            "You cannot moderate reviews."
          );
        }

        const reviews = await Review.find({
          _id: {
            $in: uniqueIds,
          },
        }).session(session);

        if (
          reviews.length !== uniqueIds.length
        ) {
          throw adminReviewError(
            404,
            "REVIEW_NOT_FOUND",
            "One or more selected reviews no longer exist."
          );
        }

        // Do not approve unverified reviews.

        if (
          status === "approved" &&
          reviews.some(
            (review) =>
              review.isVerifiedPurchase !== true
          )
        ) {
          throw adminReviewError(
            409,
            "UNVERIFIED_REVIEW",
            "Unverified reviews cannot be approved."
          );
        }

        const changedReviews = reviews.filter(
          (review) =>
            review.status !== status ||
            (
              status === "rejected" &&
              review.rejectionReason !== cleanReason
            )
        );

        const productIds = [
          ...new Set(
            changedReviews.map(
              (review) => String(review.product)
            )
          ),
        ].sort();

        // Acquire locks in a consistent order.

        for (const productId of productIds) {
          await lockProductRating(
            productId,
            session
          );
        }

        const now = new Date();

        for (const review of changedReviews) {
          const previousStatus = review.status;

          review.status = status;

          review.moderatedBy = moderatorId;

          review.moderatedAt = now;

          review.rejectionReason = cleanReason;

          review.moderationHistory.push({
            previousStatus,
            status,
            moderator: moderatorId,
            reason: cleanReason,
            moderatedAt: now,
          });

          await review.save({ session });

          const product =
            await Product.findById(review.product)
              .session(session);

          await queueReviewModerated(
            review,
            product,
            previousStatus,
            session
          );
        }

        const productRatings = [];

        for (const productId of productIds) {
          productRatings.push(
            await recalculateProductRating(
              productId,
              session
            )
          );
        }

        return {
          requestedCount: uniqueIds.length,

          modifiedCount: changedReviews.length,

          unchangedCount:
            uniqueIds.length -
            changedReviews.length,

          status,

          productRatings,
        };
      },

      {
        readPreference: "primary",

        readConcern: {
          level: "snapshot",
        },

        writeConcern: {
          w: "majority",
        },
      }
    );
  } finally {
    await session.endSession();
  }
}