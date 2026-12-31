import mongoose from "mongoose";

import {
  ADDRESS_LABELS,
  isValidProvince,
  isValidDistrict,
  normalizeSriLankanPhone,
} from "../../shipping/constants/sriLankaLocations.js";

const ALLOWED_FIELDS = [
  "label",
  "fullName",
  "phone",
  "alternativePhone",
  "addressLine1",
  "addressLine2",
  "city",
  "province",
  "district",
  "postalCode",
  "country",
  "deliveryInstructions",
  "isDefault",
];

const REQUIRED_FIELDS = [
  "fullName",
  "phone",
  "addressLine1",
  "city",
  "province",
  "district",
  "postalCode",
];

const STRING_LIMITS = {
  fullName: 100,
  addressLine1: 200,
  addressLine2: 200,
  city: 100,
  province: 100,
  district: 100,
  deliveryInstructions: 500,
};

function validateAddressBody(partial = false) {
  return (req, res, next) => {
    const body = req.body;

    const errors = [];

    const sanitized = {};

    const addError = (field, message) => {
      errors.push({
        field,
        message,
      });
    };

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body.",
      });
    }

    const keys = Object.keys(body);

    if (keys.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Address details are required.",
      });
    }

    for (const field of keys) {
      if (!ALLOWED_FIELDS.includes(field)) {
        addError(
          field,
          "Unsupported address field."
        );
      }
    }

    if (!partial) {
      for (const field of REQUIRED_FIELDS) {
        if (!Object.hasOwn(body, field)) {
          addError(
            field,
            `${field} is required.`
          );
        }
      }
    }

    // STRING FIELDS

    for (const [field, maxLength] of
      Object.entries(STRING_LIMITS)
    ) {
      if (!Object.hasOwn(body, field)) {
        continue;
      }

      const value = body[field];

      if (typeof value !== "string") {
        addError(
          field,
          "Must be a string."
        );

        continue;
      }

      const trimmed = value.trim();

      if (
        REQUIRED_FIELDS.includes(field) &&
        !trimmed
      ) {
        addError(
          field,
          "This field is required."
        );

        continue;
      }

      if (
        field === "fullName" &&
        trimmed.length < 2
      ) {
        addError(
          field,
          "Name must contain at least two characters."
        );
      }

      if (trimmed.length > maxLength) {
        addError(
          field,
          `Maximum ${maxLength} characters allowed.`
        );
      }

      sanitized[field] = trimmed;
    }

    // ADDRESS LABEL

    if (Object.hasOwn(body, "label")) {
      if (!ADDRESS_LABELS.includes(body.label)) {
        addError(
          "label",
          "Select Home, Work or Other."
        );
      } else {
        sanitized.label = body.label;
      }
    }

    // PHONE NUMBERS

    for (const field of [
      "phone",
      "alternativePhone",
    ]) {
      if (!Object.hasOwn(body, field)) {
        continue;
      }

      if (
        field === "alternativePhone" &&
        typeof body[field] === "string" &&
        body[field].trim() === ""
      ) {
        sanitized[field] = "";
        continue;
      }

      const phone =
        normalizeSriLankanPhone(body[field]);

      if (!phone) {
        addError(
          field,
          "Enter a valid Sri Lankan phone number."
        );
      } else {
        sanitized[field] = phone;
      }
    }

    // PROVINCE

    if (
      Object.hasOwn(sanitized, "province") &&
      !isValidProvince(sanitized.province)
    ) {
      addError(
        "province",
        "Select a valid province."
      );
    }

    // DISTRICT

    if (
      Object.hasOwn(sanitized, "province") &&
      Object.hasOwn(sanitized, "district") &&
      !isValidDistrict(
        sanitized.province,
        sanitized.district
      )
    ) {
      addError(
        "district",
        "District does not belong to the selected province."
      );
    }

    // POSTAL CODE

    if (Object.hasOwn(body, "postalCode")) {
      if (
        typeof body.postalCode !== "string" ||
        !/^\d{5}$/.test(body.postalCode.trim())
      ) {
        addError(
          "postalCode",
          "Enter a five-digit postal code."
        );
      } else {
        sanitized.postalCode =
          body.postalCode.trim();
      }
    }

    // COUNTRY

    if (Object.hasOwn(body, "country")) {
      if (body.country !== "Sri Lanka") {
        addError(
          "country",
          "Delivery is currently available only in Sri Lanka."
        );
      } else {
        sanitized.country = "Sri Lanka";
      }
    }

    // DEFAULT ADDRESS

    if (Object.hasOwn(body, "isDefault")) {
      if (typeof body.isDefault !== "boolean") {
        addError(
          "isDefault",
          "Must be a boolean."
        );
      } else {
        sanitized.isDefault = body.isDefault;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Address validation failed.",
        errors,
      });
    }

    req.validatedAddress = sanitized;

    next();
  };
}

export const validateCreateAddress =
  validateAddressBody(false);

export const validateUpdateAddress =
  validateAddressBody(true);

export function validateAddressId(
  req,
  res,
  next
) {
  if (
    !mongoose.isObjectIdOrHexString(
      req.params.id
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid address ID.",
    });
  }

  next();
}