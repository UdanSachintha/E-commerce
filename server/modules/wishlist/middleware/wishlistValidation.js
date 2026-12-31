import {
  body,
  param,
} from "express-validator";

import {
  validateRequest,
} from "../../../shared/middleware/validateRequest.js";

export const validateAddWishlistItem = [
  body().custom((value) => {
    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value)
    ) {
      throw new Error(
        "A valid JSON body is required."
      );
    }

    const allowedFields = ["productId"];

    const invalidFields = Object.keys(value)
      .filter(
        (field) =>
          !allowedFields.includes(field)
      );

    if (invalidFields.length > 0) {
      throw new Error(
        `Unsupported fields: ${invalidFields.join(", ")}`
      );
    }

    return true;
  }),

  body("productId")
    .isString()
    .withMessage("Product ID is required.")
    .bail()
    .isMongoId()
    .withMessage("Invalid product ID."),

  validateRequest,
];

export const validateWishlistProductId = [
  param("productId")
    .isMongoId()
    .withMessage("Invalid product ID."),

  validateRequest,
];