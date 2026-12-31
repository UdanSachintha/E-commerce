import {
  body,
  param,
} from "express-validator";
import mongoose from "mongoose";

import {
  MAX_ITEM_QUANTITY,
} from "../models/Cart.js";

import {
  validateRequest,
} from "../../../shared/middleware/validateRequest.js";

// ALLOW ONLY EXPECTED REQUEST FIELDS

function allowFields(fields) {
  return (req, res, next) => {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body.",
      });
    }

    const unknownFields = Object.keys(
      req.body
    ).filter(
      (field) => !fields.includes(field)
    );

    if (unknownFields.length > 0) {
      return res.status(400).json({
        success: false,

        message: `Unsupported fields: ${unknownFields.join(", ")}`,
      });
    }

    next();
  };
}

// STRICT QUANTITY VALIDATION

function quantityValidator(value) {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > MAX_ITEM_QUANTITY
  ) {
    throw new Error(
      `Quantity must be an integer between 1 and ${MAX_ITEM_QUANTITY}.`
    );
  }

  return true;
}

// VALIDATE ADD PRODUCT REQUEST

export const validateAddCartItem = [
  allowFields([
    "productId",
    "quantity",
  ]),

  body("productId")
    .isString()
    .withMessage("Product ID must be a string.")
    .bail()
    .isMongoId()
    .withMessage("Invalid product ID."),

  body("quantity")
    .optional()
    .custom(quantityValidator),

  validateRequest,
];

// VALIDATE PRODUCT ID PARAMETER

export const validateCartProductId = [
  param("productId")
    .isMongoId()
    .withMessage("Invalid product ID."),

  validateRequest,
];

// VALIDATE UPDATE QUANTITY REQUEST

export const validateUpdateCartItem = [
  allowFields(["quantity"]),

  param("productId")
    .isMongoId()
    .withMessage("Invalid product ID."),

  body("quantity")
    .exists()
    .withMessage("Quantity is required.")
    .bail()
    .custom(quantityValidator),

  validateRequest,
];

function allowCheckoutFields(allowedFields) {
  return body().custom((value) => {
    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      throw new Error(
        "A valid JSON request body is required."
      );
    }

    const invalidFields = Object.keys(value)
      .filter(
        (key) => !allowedFields.includes(key)
      );

    if (invalidFields.length > 0) {
      throw new Error(
        `Unsupported fields: ${invalidFields.join(", ")}`
      );
    }

    return true;
  });
}

export const validateCheckoutRequest = [
  allowCheckoutFields(["expectedItems"]),

  body("expectedItems")
    .isArray({
      min: 0,
      max: 50,
    })
    .withMessage(
      "Expected items must contain at most 50 products."
    )
    .bail()
    .custom((items) => {
      const productIds = new Set();

      for (const item of items) {
        if (
          !item ||
          typeof item !== "object" ||
          Array.isArray(item)
        ) {
          throw new Error("Invalid cart item.");
        }

        const allowedFields = [
          "productId",
          "quantity",
          "effectivePrice",
        ];

        if (
          Object.keys(item).some(
            (key) =>
              !allowedFields.includes(key)
          )
        ) {
          throw new Error(
            "Unsupported cart item fields."
          );
        }

        if (
          typeof item.productId !== "string" ||
          !mongoose.isObjectIdOrHexString(
            item.productId
          )
        ) {
          throw new Error("Invalid product ID.");
        }

        const normalizedId =
          item.productId.toLowerCase();

        if (productIds.has(normalizedId)) {
          throw new Error(
            "Duplicate product IDs are not allowed."
          );
        }

        productIds.add(normalizedId);

        if (
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > MAX_ITEM_QUANTITY
        ) {
          throw new Error(
            `Quantity must be between 1 and ${MAX_ITEM_QUANTITY}.`
          );
        }

        if (
          item.effectivePrice !== null &&
          (
            typeof item.effectivePrice !==
              "number" ||
            !Number.isFinite(
              item.effectivePrice
            ) ||
            item.effectivePrice < 0 ||
            item.effectivePrice > 1000000000
          )
        ) {
          throw new Error(
            "Invalid expected product price."
          );
        }
      }

      return true;
    }),

  validateRequest,
];

export const validateCheckoutTokenRequest = [
  allowCheckoutFields(["token"]),

  body("token")
    .isString()
    .withMessage("Checkout token is required.")
    .bail()
    .isLength({
      min: 20,
      max: 4096,
    })
    .withMessage("Invalid checkout token."),

  validateRequest,
];