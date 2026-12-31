import { PAYMENT_METHODS } from "../utils/checkoutUtils.js";
import { buildCheckoutData, createPreviewResponse, revalidateCheckout } from "../services/checkoutService.js";

// ERROR HANDLER

function handleCheckoutError(res, error) {
  if (error.status) {
    return res.status(error.status).json({
      success: false,

      code: error.code,

      message: error.message,

      ...(error.issues
        ? { issues: error.issues }
        : {}),

      ...(error.changes
        ? { changes: error.changes }
        : {}),
    });
  }

  console.error(
    "Checkout controller error:",
    error
  );

  return res.status(500).json({
    success: false,

    code: "CHECKOUT_ERROR",

    message:
      "Unable to process checkout. Please try again.",
  });
}
// GET AVAILABLE PAYMENT METHODS
// GET /api/checkout/payment-methods

export async function getPaymentMethods(
  req,
  res
) {
  res.set(
    "Cache-Control",
    "no-store"
  );

  return res.status(200).json({
    success: true,

    paymentMethods: PAYMENT_METHODS,

    defaultPaymentMethod: "cod",
  });
}

// CREATE CHECKOUT PREVIEW
// POST /api/checkout/preview

export async function createCheckoutPreview(
  req,
  res
) {
  try {
    const customerId =
      req.user._id;

    const {
      addressId,
      paymentMethod,
    } = req.validatedCheckout;

    const data = await buildCheckoutData({
      customerId,

      addressId,

      paymentMethod,
    });

    const checkout =
      createPreviewResponse({
        customerId,

        data,
      });

    res.set(
      "Cache-Control",
      "no-store"
    );

    return res.status(200).json({
      success: true,

      message:
        "Checkout preview generated successfully.",

      checkout,
    });
  } catch (error) {
    return handleCheckoutError(
      res,
      error
    );
  }
}
// VERIFY CHECKOUT
// POST /api/checkout/verify

export async function verifyCheckout(
  req,
  res
) {
  try {
    const customerId =
      req.user._id;

    const {
      checkoutToken,
      idempotencyKey,
    } = req.validatedCheckout;

    const result =
      await revalidateCheckout({
        customerId,

        checkoutToken,

        idempotencyKey,
      });

    res.set(
      "Cache-Control",
      "no-store"
    );

    // CHECKOUT INFORMATION CHANGED

    if (!result.valid) {
      const updatedCheckout =
        createPreviewResponse({
          customerId,

          data: result.currentData,
        });

      return res.status(409).json({
        success: false,

        code: "CHECKOUT_CHANGED",

        message:
          "Your checkout information has changed. Please review the updated details.",

        requiresReview: true,

        changes: result.changes,

        updatedCheckout,
      });
    }

    // CHECKOUT INFORMATION IS VALID

    return res.status(200).json({
      success: true,

      message:
        "Checkout information validated successfully.",

      valid: true,

      requiresReview: false,

      checkout: {
        ...result.currentData.checkout,

        checkoutToken,

        idempotencyKey,

        expiresAt: new Date(
          result.decoded.exp * 1000
        ).toISOString(),
      },
    });
  } catch (error) {
    return handleCheckoutError(
      res,
      error
    );
  }
}