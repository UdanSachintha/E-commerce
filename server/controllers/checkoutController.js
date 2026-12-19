import {
  buildShippingQuote,
} from "./shippingController.js";

import {
  shippingError,
} from "../utils/shippingUtils.js";

import {
  PAYMENT_METHODS,
  CHECKOUT_EXPIRY_SECONDS,
  validatePaymentMethod,
  getInitialPaymentDetails,
  generateIdempotencyKey,
  createCheckoutSnapshot,
  generateCheckoutToken,
  verifyCheckoutToken,
  detectCheckoutChanges,
} from "../utils/checkoutUtils.js";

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

// FORMAT DELIVERY ADDRESS

function formatDeliveryAddress(address) {
  return {
    _id: String(address._id),

    label: address.label,

    fullName: address.fullName,

    phone: address.phone,

    addressLine1: address.addressLine1,

    addressLine2:
      address.addressLine2 || "",

    city: address.city,

    district: address.district,

    province: address.province,

    postalCode: address.postalCode,

    country: address.country,
  };
}

// BUILD CURRENT CHECKOUT DATA

export async function buildCheckoutData({
  customerId,
  addressId,
  paymentMethod,
  session = null,
}) {
  validatePaymentMethod(paymentMethod);

  // RETRIEVE CURRENT CART, PRODUCTS,
  // ADDRESS AND SHIPPING SETTINGS

  const result = await buildShippingQuote({
    customerId,

    addressId,

    session,

    includeAddress: true,
  });

  const {
    deliveryAddress,
    ...quote
  } = result;

  if (!deliveryAddress) {
    throw shippingError(
      500,
      "CHECKOUT_ADDRESS_ERROR",
      "Unable to retrieve the delivery address."
    );
  }

  // CREATE CURRENT CHECKOUT SNAPSHOT

  const snapshot = createCheckoutSnapshot({
    quote,

    address: deliveryAddress,

    paymentMethod,
  });

  const payment =
    getInitialPaymentDetails(
      paymentMethod
    );

  return {
    snapshot,

    checkout: {
      currency: quote.currency,

      items: quote.items,

      itemCount: quote.itemCount,

      totalQuantity:
        quote.totalQuantity,

      deliveryAddress:
        formatDeliveryAddress(
          deliveryAddress
        ),

      shipping: quote.shipping,

      totals: quote.totals,

      payment: {
        ...payment,

        amountDue:
          quote.totals.grandTotal,
      },

      canPlaceOrder: true,
    },
  };
}

// CREATE SIGNED CHECKOUT PREVIEW

function createPreviewResponse({
  customerId,
  data,
}) {
  const idempotencyKey =
    generateIdempotencyKey();

  const checkoutToken =
    generateCheckoutToken({
      customerId,

      snapshot: data.snapshot,

      idempotencyKey,
    });

  const decoded = verifyCheckoutToken(
    checkoutToken,
    customerId
  );

  return {
    ...data.checkout,

    checkoutToken,

    idempotencyKey,

    previewCreatedAt: new Date(
      decoded.iat * 1000
    ).toISOString(),

    expiresAt: new Date(
      decoded.exp * 1000
    ).toISOString(),

    expiresInSeconds:
      CHECKOUT_EXPIRY_SECONDS,
  };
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

// REVALIDATE EXISTING CHECKOUT
// REUSABLE IN STAGE 10.5

export async function revalidateCheckout({
  customerId,
  checkoutToken,
  idempotencyKey,
  session = null,
}) {
  // VERIFY SIGNATURE, OWNER AND EXPIRY

  const decoded =
    verifyCheckoutToken(
      checkoutToken,
      customerId
    );

  // VERIFY IDEMPOTENCY KEY

  if (
    decoded.idempotencyKey !==
    idempotencyKey
  ) {
    throw shippingError(
      400,
      "IDEMPOTENCY_KEY_MISMATCH",
      "The checkout request key does not match."
    );
  }

  // REBUILD USING CURRENT DATABASE DATA

  const currentData =
    await buildCheckoutData({
      customerId,

      addressId:
        decoded.snapshot.addressId,

      paymentMethod:
        decoded.snapshot.paymentMethod,

      session,
    });

  // DETECT CART, PRICE, ADDRESS,
  // SHIPPING AND TOTAL CHANGES

  const changes = detectCheckoutChanges(
    decoded.snapshot,

    currentData.snapshot
  );

  return {
    decoded,

    currentData,

    changes,

    valid: changes.length === 0,
  };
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