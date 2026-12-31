
import mongoose from "mongoose";

import {
  body,
  param,
} from "express-validator";

import {
  validateRequest,
} from "../../../shared/middleware/validateRequest.js";

import {
  cloudinaryConfig,
} from "../../../config/cloudinary.js";


// Validate MongoDB ObjectId
function isValidObjectId(value) {
  return (
    typeof value === "string" &&
    mongoose.isObjectIdOrHexString(value)
  );
}


// Product ID validation
const productIdRule = () =>
  param("id")
    .custom(isValidObjectId)
    .withMessage("Invalid product ID.");


// Image ID validation
const imageIdRule = () =>
  param("imageId")
    .custom(isValidObjectId)
    .withMessage("Invalid image ID.");


// Allow only specified request fields
function allowFields(allowedFields) {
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

    const invalidFields = Object.keys(
      req.body
    ).filter(
      (field) =>
        !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,

        message:
          `Unsupported fields: ${invalidFields.join(", ")}`,
      });
    }

    next();
  };
}


// Validate product ID
export const validateProductImageRequest = [
  productIdRule(),

  validateRequest,
];


// Validate product ID and image ID
export const validateImageRequest = [
  productIdRule(),

  imageIdRule(),

  validateRequest,
];


// Validate image alternative text
export const validateImageUpdate = [
  productIdRule(),

  imageIdRule(),

  allowFields(["altText"]),

  body("altText")
    .isString()
    .withMessage(
      "Alternative text must be a string."
    )
    .bail()
    .trim()
    .isLength({ max: 150 })
    .withMessage(
      "Alternative text cannot exceed 150 characters."
    ),

  validateRequest,
];


// Validate image gallery reordering
export const validateImageReorder = [
  productIdRule(),

  allowFields(["imageIds"]),

  body("imageIds")
    .isArray({
      min: 1,

      max: cloudinaryConfig.maxImages,
    })
    .withMessage(
      "Provide a valid array of image IDs."
    )
    .bail()
    .custom((imageIds) => {
      if (
        !imageIds.every(isValidObjectId)
      ) {
        throw new Error(
          "One or more image IDs are invalid."
        );
      }

      const normalizedIds = imageIds.map(
        (id) => id.toLowerCase()
      );

      if (
        new Set(normalizedIds).size !==
        normalizedIds.length
      ) {
        throw new Error(
          "Duplicate image IDs are not allowed."
        );
      }

      return true;
    }),

  validateRequest,
];
