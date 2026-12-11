
import mongoose from "mongoose";

export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function asyncHandler(handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      if (error.status) {
        return res.status(error.status).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.name === "ValidationError" ||
        error.name === "CastError"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.name === "VersionError" ||
        error.code === 11000
      ) {
        return res.status(409).json({
          success: false,
          message:
            "The record conflicts with existing data. Refresh and try again.",
        });
      }

      next(error);
    }
  };
}

export function validateId(id) {
  if (
    typeof id !== "string" ||
    !mongoose.isObjectIdOrHexString(id)
  ) {
    throw httpError(400, "Invalid record ID.");
  }

  return id;
}

export function getPagination(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    page > 100000 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw httpError(
      400,
      "Invalid pagination parameters."
    );
  }

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function paginationResult(
  page,
  limit,
  total
) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export function searchRegex(value) {
  if (value === undefined || value === "") {
    return null;
  }

  if (
    typeof value !== "string" ||
    value.length > 100
  ) {
    throw httpError(400, "Invalid search value.");
  }

  return new RegExp(
    value.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    ),
    "i"
  );
}

export function validateEnum(
  value,
  allowed,
  field
) {
  if (!allowed.includes(value)) {
    throw httpError(
      400,
      `Invalid ${field}.`
    );
  }

  return value;
}

export function validateText(
  value,
  field,
  max = 500,
  required = false
) {
  if (
    typeof value !== "string" ||
    value.trim().length > max ||
    (required && !value.trim())
  ) {
    throw httpError(
      400,
      `Invalid ${field}.`
    );
  }

  return value.trim();
}

export function allowFields(body, fields) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw httpError(400, "Invalid request body.");
  }

  if (
    Object.keys(body).some(
      (key) => !fields.includes(key)
    )
  ) {
    throw httpError(
      400,
      "Request contains unsupported fields."
    );
  }
}
