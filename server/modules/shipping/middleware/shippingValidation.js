import mongoose from "mongoose";

export function validateShippingQuote(
  req,
  res,
  next
) {
  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return res.status(400).json({
      success: false,
      code: "INVALID_REQUEST",
      message: "Invalid shipping request.",
    });
  }

  const allowedFields = ["addressId"];

  const unsupportedFields =
    Object.keys(body).filter(
      (field) =>
        !allowedFields.includes(field)
    );

  if (unsupportedFields.length > 0) {
    return res.status(400).json({
      success: false,
      code: "UNSUPPORTED_FIELDS",
      message:
        "Only the delivery address ID is accepted.",

      errors: unsupportedFields.map(
        (field) => ({
          field,
          message: "Unsupported field.",
        })
      ),
    });
  }

  if (
    typeof body.addressId !== "string" ||
    !mongoose.isObjectIdOrHexString(
      body.addressId
    )
  ) {
    return res.status(400).json({
      success: false,
      code: "INVALID_ADDRESS_ID",
      message:
        "Select a valid delivery address.",
    });
  }

  req.validatedShipping = {
    addressId: body.addressId,
  };

  next();
}