import { buildShippingQuote } from "../services/shippingService.js";

// ERROR HANDLER

function handleShippingError(res, error) {
  if (error.status) {
    return res.status(error.status).json({
      success: false,

      code: error.code,

      message: error.message,

      ...(error.issues
        ? { issues: error.issues }
        : {}),
    });
  }

  console.error(
    "Shipping service error:",
    error
  );

  return res.status(500).json({
    success: false,

    code: "SHIPPING_ERROR",

    message:
      "Unable to calculate shipping. Please try again.",
  });
}

// GET SHIPPING QUOTE

export async function getShippingQuote(
  req,
  res
) {
  try {
    const quote = await buildShippingQuote({
      customerId: req.user._id,

      addressId:
        req.validatedShipping.addressId,
    });

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      quote,
    });
  } catch (error) {
    return handleShippingError(
      res,
      error
    );
  }
}
