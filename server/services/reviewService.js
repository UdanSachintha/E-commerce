import mongoose from "mongoose";

import Review, {
  MAX_REVIEW_TITLE_LENGTH,
  MAX_REVIEW_COMMENT_LENGTH,
} from "../models/Review.js";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/user.js";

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

  try {
    const review = await Review.create({
      customer: customerId,

      product: productId,

      order:
        eligibility.verifiedPurchase.orderId,

      ...validatedInput,

      isVerifiedPurchase: true,

      status: "pending",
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

  try {
    await review.save();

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

  const review = await Review.findById(id);

  if (!review) {
    throw reviewError(
      404,
      "REVIEW_NOT_FOUND",
      "Review not found."
    );
  }

  if (status === "approved") {
    review.approve(admin._id);
  } else if (status === "rejected") {
    review.reject(admin._id, reason.trim());
  } else {
    review.resetModeration();
  }

  try {
    await review.save();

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