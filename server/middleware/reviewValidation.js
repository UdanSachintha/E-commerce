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