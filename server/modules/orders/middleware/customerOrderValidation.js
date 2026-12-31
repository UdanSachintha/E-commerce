import mongoose from "mongoose";

export const CUSTOMER_ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

export const CUSTOMER_PAYMENT_STATUSES = [
  "pending",
  "processing",
  "paid",
  "failed",
  "partially-refunded",
  "refunded",
];

export const CUSTOMER_ORDER_SORT_OPTIONS = [
  "newest",
  "oldest",
  "amount-high",
  "amount-low",
];

const ALLOWED_QUERY_FIELDS = new Set([
  "page",
  "limit",
  "search",
  "status",
  "paymentStatus",
  "sort",
]);

function validationError(res, errors) {
  return res.status(400).json({
    success: false,
    code: "VALIDATION_ERROR",
    message: "Invalid order request.",
    errors,
  });
}

// Validate order history query parameters

export function validateCustomerOrderQuery(
  req,
  res,
  next
) {
  const errors = [];
  const query = req.query;

  for (const key of Object.keys(query)) {
    if (!ALLOWED_QUERY_FIELDS.has(key)) {
      errors.push({
        field: key,
        message: `Unsupported query parameter: ${key}`,
      });
    }
  }

  function readString(field, fallback = "") {
    const value = query[field];

    if (value === undefined) {
      return fallback;
    }

    if (typeof value !== "string") {
      errors.push({
        field,
        message: `${field} must be a string.`,
      });

      return fallback;
    }

    return value.trim();
  }

  function readInteger(
    field,
    fallback,
    min,
    max
  ) {
    const value = readString(
      field,
      String(fallback)
    );

    if (!/^\d+$/.test(value)) {
      errors.push({
        field,
        message: `${field} must be an integer.`,
      });

      return fallback;
    }

    const number = Number(value);

    if (
      !Number.isSafeInteger(number) ||
      number < min ||
      number > max
    ) {
      errors.push({
        field,
        message:
          `${field} must be between ${min} and ${max}.`,
      });

      return fallback;
    }

    return number;
  }

  const page = readInteger(
    "page",
    1,
    1,
    10000
  );

  const limit = readInteger(
    "limit",
    10,
    1,
    50
  );

  const search = readString("search");

  const status = readString(
    "status",
    "all"
  );

  const paymentStatus = readString(
    "paymentStatus",
    "all"
  );

  const sort = readString(
    "sort",
    "newest"
  );

  if (search.length > 100) {
    errors.push({
      field: "search",
      message:
        "Search cannot exceed 100 characters.",
    });
  }

  if (
    status !== "all" &&
    !CUSTOMER_ORDER_STATUSES.includes(status)
  ) {
    errors.push({
      field: "status",
      message: "Invalid order status.",
    });
  }

  if (
    paymentStatus !== "all" &&
    !CUSTOMER_PAYMENT_STATUSES.includes(
      paymentStatus
    )
  ) {
    errors.push({
      field: "paymentStatus",
      message: "Invalid payment status.",
    });
  }

  if (
    !CUSTOMER_ORDER_SORT_OPTIONS.includes(sort)
  ) {
    errors.push({
      field: "sort",
      message: "Invalid sorting option.",
    });
  }

  if (errors.length > 0) {
    return validationError(res, errors);
  }

  req.validatedOrderQuery = {
    page,
    limit,
    search,
    status,
    paymentStatus,
    sort,
  };

  next();
}

// Validate individual order ID

export function validateCustomerOrderId(
  req,
  res,
  next
) {
  const { id } = req.params;

  if (
    typeof id !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(id) ||
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    return validationError(res, [
      {
        field: "id",
        message: "Invalid order ID.",
      },
    ]);
  }

  next();
}