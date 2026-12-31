import mongoose from "mongoose";

import {
  PAYMENT_METHODS,
} from "../utils/checkoutUtils.js";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// VALIDATE REQUEST BODY

function validateBody(body, allowedFields) {
  const errors = [];

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return [
      {
        field: "body",
        message: "Invalid request body.",
      },
    ];
  }

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push({
        field,
        message: "Unsupported field.",
      });
    }
  }

  return errors;
}

// SEND VALIDATION ERROR

function sendValidationError(res, errors) {
  return res.status(400).json({
    success: false,

    code: "VALIDATION_ERROR",

    message:
      "Please provide valid checkout information.",

    errors,
  });
}

// VALIDATE ADDRESS ID

function validateAddressId(addressId) {
  return (
    typeof addressId === "string" &&
    mongoose.isObjectIdOrHexString(addressId)
  );
}

// VALIDATE CHECKOUT PREVIEW

export function validateCheckoutPreview(
  req,
  res,
  next
) {
  const errors = validateBody(
    req.body,
    [
      "addressId",
      "paymentMethod",
    ]
  );

  const {
    addressId,
    paymentMethod,
  } = req.body || {};

  if (!validateAddressId(addressId)) {
    errors.push({
      field: "addressId",

      message:
        "Select a valid delivery address.",
    });
  }

  const validPaymentMethods =
    PAYMENT_METHODS.map(
      (method) => method.value
    );

  if (
    typeof paymentMethod !== "string" ||
    !validPaymentMethods.includes(
      paymentMethod
    )
  ) {
    errors.push({
      field: "paymentMethod",

      message:
        "Select a valid payment method.",
    });
  }

  if (errors.length > 0) {
    return sendValidationError(
      res,
      errors
    );
  }

  req.validatedCheckout = {
    addressId,

    paymentMethod,
  };

  next();
}

// VALIDATE CHECKOUT VERIFICATION

export function validateCheckoutVerification(
  req,
  res,
  next
) {
  const errors = validateBody(
    req.body,
    [
      "checkoutToken",
      "idempotencyKey",
    ]
  );

  const {
    checkoutToken,
    idempotencyKey,
  } = req.body || {};

  if (
    typeof checkoutToken !== "string" ||
    checkoutToken.length > 8192 ||
    !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(
      checkoutToken
    )
  ) {
    errors.push({
      field: "checkoutToken",

      message:
        "A valid checkout token is required.",
    });
  }

  if (
    typeof idempotencyKey !== "string" ||
    !UUID_PATTERN.test(idempotencyKey)
  ) {
    errors.push({
      field: "idempotencyKey",

      message:
        "A valid idempotency key is required.",
    });
  }

  if (errors.length > 0) {
    return sendValidationError(
      res,
      errors
    );
  }

  req.validatedCheckout = {
    checkoutToken,

    idempotencyKey,
  };

  next();
}