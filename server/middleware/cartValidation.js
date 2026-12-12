import {
  body,
  param,
} from "express-validator";

import {
  MAX_ITEM_QUANTITY,
} from "../models/Cart.js";

import {
  validateRequest,
} from "./validateRequest.js";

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