import mongoose from "mongoose";

import {
  validateReviewInput,
} from "../services/reviewService.js";

export const REVIEW_SORT_OPTIONS = [
  "newest",
  "oldest",
  "highest-rating",
  "lowest-rating",
];

export const REVIEW_FILTER_STATUSES = [
  "all",
  "pending",
  "approved",
  "rejected",
];

function badRequest(code, message) {
  const error = new Error(message);

  error.status = 400;
  error.statusCode = 400;
  error.code = code;

  return error;
}

function isValidId(value) {
  return (
    typeof value === "string" &&
    mongoose.isObjectIdOrHexString(value)
  );
}

function requireId(value, field) {
  if (!isValidId(value)) {
    throw badRequest(
      "INVALID_ID",
      `Invalid ${field}.`
    );
  }

  return value;
}

function parseInteger(
  value,
  field,
  defaultValue,
  min,
  max
) {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {
    throw badRequest(
      "INVALID_QUERY",
      `${field} must be an integer.`
    );
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number < min ||
    number > max
  ) {
    throw badRequest(
      "INVALID_QUERY",
      `${field} must be between ${min} and ${max}.`
    );
  }

  return number;
}

function parseOption(
  value,
  field,
  options,
  defaultValue
) {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== "string" ||
    !options.includes(value)
  ) {
    throw badRequest(
      "INVALID_QUERY",
      `Invalid ${field}.`
    );
  }

  return value;
}

function requireObject(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw badRequest(
      "INVALID_REVIEW",
      "Invalid request body."
    );
  }
}

function rejectUnknownFields(
  input,
  allowedFields
) {
  for (const field of Object.keys(input)) {
    if (!allowedFields.includes(field)) {
      throw badRequest(
        "INVALID_FIELD",
        `Field '${field}' is not allowed.`
      );
    }
  }
}

// --------------------------------------------------
// PRODUCT ID VALIDATION
// --------------------------------------------------

export function validateReviewProductId(
  req,
  res,
  next
) {
  try {
    requireId(
      req.params.productId,
      "product ID"
    );

    next();
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// REVIEW ID VALIDATION
// --------------------------------------------------

export function validateReviewId(
  req,
  res,
  next
) {
  try {
    requireId(
      req.params.id,
      "review ID"
    );

    next();
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// CREATE REVIEW
// --------------------------------------------------

export function validateCreateReview(
  req,
  res,
  next
) {
  try {
    requireObject(req.body);

    rejectUnknownFields(req.body, [
      "productId",
      "orderId",
      "rating",
      "title",
      "comment",
    ]);

    const {
      productId,
      orderId,
      ...reviewInput
    } = req.body;

    requireId(productId, "product ID");

    if (orderId !== undefined) {
      requireId(orderId, "order ID");
    }

    const input =
      validateReviewInput(reviewInput);

    req.validatedReview = {
      productId,
      orderId: orderId ?? null,
      input,
    };

    next();
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// UPDATE REVIEW
// --------------------------------------------------

export function validateUpdateReview(
  req,
  res,
  next
) {
  try {
    requireObject(req.body);

    req.validatedReview =
      validateReviewInput(req.body, {
        partial: true,
      });

    next();
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// ELIGIBILITY QUERY
// --------------------------------------------------

export function validateEligibilityQuery(
  req,
  res,
  next
) {
  try {
    rejectUnknownFields(req.query, [
      "orderId",
    ]);

    const { orderId } = req.query;

    if (orderId !== undefined) {
      requireId(orderId, "order ID");
    }

    req.validatedEligibility = {
      orderId: orderId ?? null,
    };

    next();
  } catch (error) {
    next(error);
  }
}

// --------------------------------------------------
// REVIEW LIST QUERY
// --------------------------------------------------

function parseReviewQuery(
  query,
  customerOnly = false
) {
  const allowedFields = [
    "page",
    "limit",
    "rating",
    "sort",
  ];

  if (customerOnly) {
    allowedFields.push("status");
  }

  rejectUnknownFields(
    query,
    allowedFields
  );

  const result = {
    page: parseInteger(
      query.page,
      "page",
      1,
      1,
      10000
    ),

    limit: parseInteger(
      query.limit,
      "limit",
      10,
      1,
      50
    ),

    rating: parseInteger(
      query.rating,
      "rating",
      null,
      1,
      5
    ),

    sort: parseOption(
      query.sort,
      "sort",
      REVIEW_SORT_OPTIONS,
      "newest"
    ),
  };

  if (customerOnly) {
    result.status = parseOption(
      query.status,
      "status",
      REVIEW_FILTER_STATUSES,
      "all"
    );
  }

  return result;
}

export function validatePublicReviewQuery(
  req,
  res,
  next
) {
  try {
    req.validatedReviewQuery =
      parseReviewQuery(req.query);

    next();
  } catch (error) {
    next(error);
  }
}

export function validateCustomerReviewQuery(
  req,
  res,
  next
) {
  try {
    req.validatedReviewQuery =
      parseReviewQuery(req.query, true);

    next();
  } catch (error) {
    next(error);
  }
}

const ADMIN_REVIEW_STATUSES = [
  "all",
  "pending",
  "approved",
  "rejected",
];

const ADMIN_REVIEW_SORT_OPTIONS = [
  "newest",
  "oldest",
  "rating-high",
  "rating-low",
];

function invalidAdminReview(
  res,
  message
) {
  return res.status(400).json({
    success: false,
    code: "VALIDATION_ERROR",
    message,
  });
}

export function validateAdminReviewId(
  req,
  res,
  next
) {
  if (
    !/^[a-f0-9]{24}$/i.test(
      req.params.id || ""
    )
  ) {
    return invalidAdminReview(
      res,
      "Invalid review identifier."
    );
  }

  next();
}

export function validateAdminReviewQuery(
  req,
  res,
  next
) {
  const {
    page = "1",
    limit = "10",
    search = "",
    status = "all",
    rating = "all",
    sort = "newest",
  } = req.query;

  if (
    typeof page !== "string" ||
    !/^[1-9]\d*$/.test(page) ||
    Number(page) > 10000
  ) {
    return invalidAdminReview(
      res,
      "Invalid page number."
    );
  }

  if (
    typeof limit !== "string" ||
    !/^[1-9]\d*$/.test(limit) ||
    Number(limit) > 50
  ) {
    return invalidAdminReview(
      res,
      "Limit must be between 1 and 50."
    );
  }

  if (
    typeof search !== "string" ||
    search.trim().length > 100
  ) {
    return invalidAdminReview(
      res,
      "Search must not exceed 100 characters."
    );
  }

  if (
    !ADMIN_REVIEW_STATUSES.includes(status)
  ) {
    return invalidAdminReview(
      res,
      "Invalid review status."
    );
  }

  if (
    !["all", "1", "2", "3", "4", "5"]
      .includes(rating)
  ) {
    return invalidAdminReview(
      res,
      "Invalid rating filter."
    );
  }

  if (
    !ADMIN_REVIEW_SORT_OPTIONS.includes(sort)
  ) {
    return invalidAdminReview(
      res,
      "Invalid sort option."
    );
  }

  req.validatedAdminReviewQuery = {
    page: Number(page),
    limit: Number(limit),
    search: search.trim(),
    status,
    rating,
    sort,
  };

  next();
}

export function validateReviewModeration(
  req,
  res,
  next
) {
  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return invalidAdminReview(
      res,
      "Invalid request body."
    );
  }

  const allowedFields = [
    "status",
    "reason",
  ];

  if (
    Object.keys(body).some(
      (key) => !allowedFields.includes(key)
    )
  ) {
    return invalidAdminReview(
      res,
      "Unsupported moderation fields."
    );
  }

  const {
    status,
    reason = "",
  } = body;

  if (
    !["approved", "rejected"].includes(status)
  ) {
    return invalidAdminReview(
      res,
      "Status must be approved or rejected."
    );
  }

  if (
    typeof reason !== "string" ||
    reason.trim().length > 500
  ) {
    return invalidAdminReview(
      res,
      "Invalid rejection reason."
    );
  }

  if (
    status === "rejected" &&
    reason.trim().length < 5
  ) {
    return invalidAdminReview(
      res,
      "Rejection reason must contain at least 5 characters."
    );
  }

  req.validatedModeration = {
    status,

    reason:
      status === "rejected"
        ? reason.trim()
        : "",
  };

  next();
}

export function validateBulkReviewModeration(
  req,
  res,
  next
) {
  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return invalidAdminReview(
      res,
      "Invalid request body."
    );
  }

  const {
    reviewIds,
    ...moderation
  } = req.body;

  if (
    !Array.isArray(reviewIds) ||
    reviewIds.length < 1 ||
    reviewIds.length > 50 ||
    !reviewIds.every(
      (id) =>
        typeof id === "string" &&
        /^[a-f0-9]{24}$/i.test(id)
    )
  ) {
    return invalidAdminReview(
      res,
      "Select between 1 and 50 valid reviews."
    );
  }

  req.validatedReviewIds = [
    ...new Set(
      reviewIds.map(
        (id) => id.toLowerCase()
      )
    ),
  ];

  req.body = moderation;

  return validateReviewModeration(
    req,
    res,
    next
  );
}