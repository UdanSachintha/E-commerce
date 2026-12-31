import mongoose from "mongoose";
import { body, param, query } from "express-validator";

import { validateRequest } from "../../../shared/middleware/validateRequest.js";

// ==========================================
// ALLOWED FIELDS
// ==========================================

const allowedFields = [
  "name",
  "description",
  "parentCategory",
  "image",
  "isActive",
  "displayOrder",
];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const isObject = (value) => {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
};

const isObjectId = (value) => {
  return (
    typeof value === "string" &&
    mongoose.isObjectIdOrHexString(value)
  );
};

const allowFields = (fields) => {
  return (req, res, next) => {
    if (!isObject(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body must be a JSON object.",
      });
    }

    const keys = Object.keys(req.body);

    if (keys.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Request body cannot be empty.",
      });
    }

    const invalidFields = keys.filter(
      (key) => !fields.includes(key)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Unsupported fields: ${invalidFields.join(", ")}`,
      });
    }

    next();
  };
};

// ==========================================
// CATEGORY ID VALIDATION
// ==========================================

const categoryIdRule = () =>
  param("id")
    .custom(isObjectId)
    .withMessage("Invalid category ID.");

// ==========================================
// CATEGORY NAME VALIDATION
// ==========================================

const categoryNameRule = () =>
  body("name")
    .isString()
    .withMessage("Category name must be a string.")
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage(
      "Category name must contain 2 to 100 characters."
    );

// ==========================================
// IMAGE VALIDATION
// ==========================================

const validateImage = (value) => {
  if (value === null) {
    return true;
  }

  if (!isObject(value)) {
    throw new Error("Image must be an object or null.");
  }

  const imageFields = [
    "url",
    "publicId",
    "altText",
  ];

  if (
    Object.keys(value).some(
      (key) => !imageFields.includes(key)
    )
  ) {
    throw new Error("Unsupported image attributes.");
  }

  if (
    typeof value.url !== "string" ||
    !value.url.trim() ||
    value.url.length > 2048
  ) {
    throw new Error("A valid image URL is required.");
  }

  try {
    const url = new URL(value.url);

    if (
      !["http:", "https:"].includes(url.protocol)
    ) {
      throw new Error();
    }
  } catch {
    throw new Error(
      "Image URL must use HTTP or HTTPS."
    );
  }

  // Managed image IDs will be assigned by the
  // upload service in Stage 6.3.

  if (
    value.publicId !== undefined &&
    value.publicId !== ""
  ) {
    throw new Error(
      "Managed image IDs cannot be assigned manually."
    );
  }

  if (
    value.altText !== undefined &&
    (
      typeof value.altText !== "string" ||
      value.altText.length > 150
    )
  ) {
    throw new Error(
      "Image alternative text cannot exceed 150 characters."
    );
  }

  return true;
};

// ==========================================
// OPTIONAL CATEGORY FIELD RULES
// ==========================================

const optionalCategoryRules = () => [
  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string.")
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage(
      "Description cannot exceed 1000 characters."
    ),

  body("parentCategory")
    .optional()
    .custom((value) => {
      return value === null || isObjectId(value);
    })
    .withMessage(
      "Parent category must be a valid ID or null."
    ),

  body("image")
    .optional()
    .custom(validateImage),

  body("isActive")
    .optional()
    .custom((value) => typeof value === "boolean")
    .withMessage("isActive must be a boolean."),

  body("displayOrder")
    .optional()
    .custom((value) => {
      return (
        typeof value === "number" &&
        Number.isInteger(value) &&
        value >= 0 &&
        value <= 10000
      );
    })
    .withMessage(
      "Display order must be an integer between 0 and 10000."
    ),
];

// ==========================================
// CREATE CATEGORY VALIDATION
// ==========================================

export const validateCreateCategory = [
  allowFields(allowedFields),

  categoryNameRule(),

  ...optionalCategoryRules(),

  validateRequest,
];

// ==========================================
// UPDATE CATEGORY VALIDATION
// ==========================================

export const validateUpdateCategory = [
  categoryIdRule(),

  allowFields(allowedFields),

  categoryNameRule().optional(),

  ...optionalCategoryRules(),

  validateRequest,
];

// ==========================================
// CATEGORY STATUS VALIDATION
// ==========================================

export const validateCategoryStatus = [
  categoryIdRule(),

  allowFields(["isActive"]),

  body("isActive")
    .custom((value) => typeof value === "boolean")
    .withMessage("isActive must be a boolean."),

  validateRequest,
];

// ==========================================
// CATEGORY ID PARAMETER VALIDATION
// ==========================================

export const validateCategoryId = [
  categoryIdRule(),

  validateRequest,
];

// ==========================================
// ADMIN CATEGORY QUERY VALIDATION
// ==========================================

export const validateAdminCategoryQuery = [
  query("search")
    .optional()
    .isString()
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Invalid search value."),

  query("status")
    .optional()
    .isIn(["all", "active", "inactive"])
    .withMessage("Invalid category status filter."),

  query("parent")
    .optional()
    .custom((value) => {
      return (
        ["all", "root", "subcategories"].includes(value) ||
        isObjectId(value)
      );
    })
    .withMessage("Invalid parent category filter."),

  query("sort")
    .optional()
    .isIn([
      "displayOrder",
      "nameAsc",
      "nameDesc",
      "newest",
      "oldest",
    ])
    .withMessage("Invalid sorting option."),

  query("page")
    .optional()
    .isString()
    .bail()
    .isInt({ min: 1, max: 100000 })
    .withMessage("Invalid page number."),

  query("limit")
    .optional()
    .isString()
    .bail()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100."),

  validateRequest,
];

// ==========================================
// PUBLIC CATEGORY QUERY VALIDATION
// ==========================================

export const validatePublicCategoryQuery = [
  query("format")
    .optional()
    .isIn(["tree", "flat"])
    .withMessage(
      "Category format must be tree or flat."
    ),

  validateRequest,
];

// ==========================================
// CATEGORY SLUG VALIDATION
// ==========================================

export const validateCategorySlug = [
  param("slug")
    .isString()
    .bail()
    .isLength({ min: 1, max: 150 })
    .bail()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Invalid category slug."),

  validateRequest,
];