
import mongoose from "mongoose";
import {
  body,
  param,
  query,
} from "express-validator";

import {
  PRODUCT_ROOMS,
  MAX_PRODUCT_IMAGES,
} from "../models/Product.js";

import {
  validateRequest,
} from "../../../shared/middleware/validateRequest.js";

const allowedFields = [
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


export function validateUnmanagedImages(
  req,
  res,
  next
) {
  if (
    !Object.prototype.hasOwnProperty.call(
      req.body || {},
      "images"
    )
  ) {
    return next();
  }

  if (!Array.isArray(req.body.images)) {
    return res.status(400).json({
      success: false,

      message: "Images must be an array.",
    });
  }

  const containsInvalidImage =
    req.body.images.some((image) => {
      if (
        !image ||
        typeof image !== "object" ||
        Array.isArray(image)
      ) {
        return true;
      }

      const allowedFields = [
        "url",
        "publicId",
        "altText",
        "isPrimary",
        "_id",
      ];

      const hasUnknownFields =
        Object.keys(image).some(
          (field) =>
            !allowedFields.includes(field)
        );

      return (
        hasUnknownFields ||
        (
          image.publicId !== undefined &&
          image.publicId !== ""
        )
      );
    });

  if (containsInvalidImage) {
    return res.status(400).json({
      success: false,

      message:
        "Cloudinary-managed images must be added through the image upload API.",
    });
  }

  next();
}


function isObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function isMoney(value, minimum = 0) {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= minimum &&
    value <= 1000000000 &&
    Math.abs(
      value * 100 - Math.round(value * 100)
    ) < 0.0001
  );
}

function isQuantity(value) {
  return (
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 1000000000
  );
}

function isUrl(value) {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      value.length <= 2048
    );
  } catch {
    return false;
  }
}

function allowFields(fields) {
  return (req, res, next) => {
    if (
      !isObject(req.body) ||
      Object.keys(req.body).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A non-empty JSON object is required.",
      });
    }

    const unknownFields = Object.keys(
      req.body
    ).filter((field) => !fields.includes(field));

    if (unknownFields.length) {
      return res.status(400).json({
        success: false,
        message:
          `Unsupported fields: ${unknownFields.join(", ")}`,
      });
    }

    next();
  };
}

function textField(
  field,
  min,
  max,
  required = false
) {
  let chain = body(field);

  if (!required) {
    chain = chain.optional();
  }

  return chain
    .isString()
    .withMessage(`${field} must be a string.`)
    .bail()
    .trim()
    .isLength({ min, max })
    .withMessage(
      `${field} must contain ${min}-${max} characters.`
    );
}

function booleanField(field, required = false) {
  let chain = body(field);

  if (!required) {
    chain = chain.optional();
  }

  return chain
    .custom((value) => typeof value === "boolean")
    .withMessage(`${field} must be a Boolean.`);
}

function productRules(required = false) {
  let sku = body("sku");
  let category = body("category");
  let price = body("price");

  if (!required) {
    sku = sku.optional();
    category = category.optional();
    price = price.optional();
  }

  return [
    textField("name", 2, 150, required),
    textField("description", 10, 5000, required),
    textField("shortDescription", 0, 300),
    textField("brand", 0, 100),
    textField("material", 0, 200),
    textField("color", 0, 100),
    textField("warranty", 0, 300),
    textField("careInstructions", 0, 2000),

    sku
      .isString()
      .bail()
      .trim()
      .matches(/^[A-Za-z0-9][A-Za-z0-9_-]{2,49}$/)
      .withMessage("Invalid SKU format."),

    category
      .custom(
        (value) =>
          typeof value === "string" &&
          mongoose.isObjectIdOrHexString(value)
      )
      .withMessage("Invalid category ID."),

    price
      .custom((value) => isMoney(value, 0.01))
      .withMessage("Price must be a positive monetary amount."),

    body("salePrice")
      .optional()
      .custom(
        (value) =>
          value === null || isMoney(value, 0.01)
      )
      .withMessage("Invalid sale price."),

    body("costPrice")
      .optional()
      .custom(
        (value) =>
          value === null || isMoney(value)
      )
      .withMessage("Invalid cost price."),

    body("stock")
      .optional()
      .custom(isQuantity)
      .withMessage("Stock must be a non-negative integer."),

    body("lowStockThreshold")
      .optional()
      .custom(isQuantity)
      .withMessage("Invalid low-stock threshold."),

    body("room")
      .optional()
      .custom(
        (values) =>
          Array.isArray(values) &&
          values.every((value) =>
            PRODUCT_ROOMS.includes(value)
          ) &&
          new Set(values).size === values.length
      )
      .withMessage("Invalid or duplicate room types."),

    body("tags")
      .optional()
      .custom((values) => {
        if (
          !Array.isArray(values) ||
          values.length > 15
        ) {
          return false;
        }

        if (
          !values.every(
            (value) =>
              typeof value === "string" &&
              value.trim().length >= 1 &&
              value.trim().length <= 50
          )
        ) {
          return false;
        }

        const normalized = values.map(
          (value) => value.trim().toLowerCase()
        );

        return (
          new Set(normalized).size ===
          normalized.length
        );
      })
      .withMessage("Provide up to 15 unique tags."),

    body("images")
      .optional()
      .custom((images) => {
        if (
          !Array.isArray(images) ||
          images.length > MAX_PRODUCT_IMAGES
        ) {
          return false;
        }

        for (const image of images) {
          if (!isObject(image)) return false;

          if (
            Object.keys(image).some(
              (key) =>
                ![
                  "url",
                  "altText",
                  "isPrimary",
                ].includes(key)
            )
          ) {
            return false;
          }

          if (!isUrl(image.url)) return false;

          if (
            image.altText !== undefined &&
            (
              typeof image.altText !== "string" ||
              image.altText.length > 150
            )
          ) {
            return false;
          }

          if (
            image.isPrimary !== undefined &&
            typeof image.isPrimary !== "boolean"
          ) {
            return false;
          }
        }

        const urls = images.map(
          (image) => image.url.trim()
        );

        return (
          new Set(urls).size === urls.length &&
          images.filter(
            (image) => image.isPrimary
          ).length <= 1
        );
      })
      .withMessage(
        "Invalid images, duplicate URLs or multiple primary images."
      ),

    body("dimensions")
      .optional()
      .custom((value) => {
        if (!isObject(value)) return false;

        if (
          Object.keys(value).some(
            (key) =>
              ![
                "width",
                "height",
                "depth",
                "unit",
              ].includes(key)
          )
        ) {
          return false;
        }

        for (const key of [
          "width",
          "height",
          "depth",
        ]) {
          const number = value[key];

          if (
            number !== undefined &&
            number !== null &&
            (
              typeof number !== "number" ||
              !Number.isFinite(number) ||
              number < 0.01 ||
              number > 100000
            )
          ) {
            return false;
          }
        }

        return (
          value.unit === undefined ||
          ["cm", "mm", "in"].includes(value.unit)
        );
      })
      .withMessage("Invalid product dimensions."),

    body("weight")
      .optional()
      .custom(
        (value) =>
          value === null ||
          (
            typeof value === "number" &&
            Number.isFinite(value) &&
            value >= 0.01 &&
            value <= 100000
          )
      )
      .withMessage("Invalid product weight."),

    booleanField("assemblyRequired"),
    booleanField("isActive"),
    booleanField("isFeatured"),
  ];
}

export const validateProductId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid product ID."),
  validateRequest,
];

export const validateProductSlug = [
  param("slug")
    .isString()
    .isLength({ min: 1, max: 200 })
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Invalid product slug."),
  validateRequest,
];

export const validateCreateProduct = [
  allowFields(allowedFields),
  ...productRules(true),
  validateRequest,
];

export const validateUpdateProduct = [
  allowFields(allowedFields),
  ...productRules(false),
  validateRequest,
];

export const validateProductStatus = [
  allowFields(["isActive"]),
  booleanField("isActive", true),
  validateRequest,
];

export const validateFeaturedStatus = [
  allowFields(["isFeatured"]),
  booleanField("isFeatured", true),
  validateRequest,
];

export const validateStockUpdate = [
  allowFields(["stock", "lowStockThreshold"]),

  body("stock")
    .custom(isQuantity)
    .withMessage("Invalid stock quantity."),

  body("lowStockThreshold")
    .optional()
    .custom(isQuantity)
    .withMessage("Invalid low-stock threshold."),

  validateRequest,
];

export const validateProductQuery = [
  query("page")
    .optional()
    .isInt({ min: 1, max: 100000 }),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 }),

  query("search")
    .optional()
    .isString()
    .bail()
    .trim()
    .isLength({ max: 100 }),

  query("category")
    .optional()
    .isString()
    .isLength({ min: 1, max: 200 }),

  query("status")
    .optional()
    .isIn(["active", "inactive"]),

  query("featured")
    .optional()
    .isIn(["true", "false"]),

  query("room")
    .optional()
    .isIn(PRODUCT_ROOMS),

  query("stockStatus")
    .optional()
    .isIn([
      "in-stock",
      "low-stock",
      "out-of-stock",
    ]),

  query("sort")
    .optional()
    .isIn([
      "newest",
      "oldest",
      "name-asc",
      "name-desc",
      "price-asc",
      "price-desc",
      "stock-asc",
      "stock-desc",
      "rating-high",
      "most-reviewed",
    ]),

  query("minPrice")
    .optional()
    .isFloat({
      min: 0,
      max: 1000000000,
    }),

  query("maxPrice")
    .optional()
    .isFloat({
      min: 0,
      max: 1000000000,
    })
    .bail()
    .custom((value, { req }) => {
      return (
        req.query.minPrice === undefined ||
        Number(value) >=
          Number(req.query.minPrice)
      );
    })
    .withMessage(
      "Maximum price cannot be lower than minimum price."
    ),

  query("minRating")
    .optional()
    .isFloat({
      min: 0,
      max: 5,
    })
    .bail()
    .custom((value) => {
      const decimalPlaces =
        String(value).split(".")[1]?.length || 0;

      return decimalPlaces <= 2;
    })
    .withMessage(
      "Minimum rating must be between 0 and 5 with at most 2 decimal places."
    ),

  validateRequest,
];
