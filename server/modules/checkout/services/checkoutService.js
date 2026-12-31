import {
  buildShippingQuote,
} from "../../shipping/services/shippingService.js";

import {
  shippingError,
} from "../../shipping/utils/shippingUtils.js";

import {
  CHECKOUT_EXPIRY_SECONDS,
  validatePaymentMethod,
  getInitialPaymentDetails,
  generateIdempotencyKey,
  createCheckoutSnapshot,
  generateCheckoutToken,
  verifyCheckoutToken,
  detectCheckoutChanges,
} from "../utils/checkoutUtils.js";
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

export function createPreviewResponse({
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
