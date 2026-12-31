import crypto from "node:crypto";
import jwt from "jsonwebtoken";

import {
  toCents,
  shippingError,
} from "../../shipping/utils/shippingUtils.js";

// CHECKOUT CONFIGURATION

export const CHECKOUT_EXPIRY_SECONDS = 300;

export const PAYMENT_METHODS = Object.freeze([
  Object.freeze({
    value: "cod",
    label: "Cash on Delivery",
    description: "Pay when your order is delivered.",
    enabled: true,
  }),

  Object.freeze({
    value: "card",
    label: "Credit / Debit Card",
    description: "Pay securely using your card.",
    enabled: false,
  }),
]);

// GET CHECKOUT TOKEN SECRET

function getCheckoutSecret() {
  const secret = process.env.CHECKOUT_TOKEN_SECRET;

  if (!secret || secret.length < 32) {
    throw shippingError(
      500,
      "CHECKOUT_CONFIGURATION_ERROR",
      "Checkout configuration is unavailable."
    );
  }

  return secret;
}

// VALIDATE PAYMENT METHOD

export function validatePaymentMethod(method) {
  const paymentMethod = PAYMENT_METHODS.find(
    (item) => item.value === method
  );

  if (!paymentMethod) {
    throw shippingError(
      400,
      "INVALID_PAYMENT_METHOD",
      "Select a valid payment method."
    );
  }

  if (!paymentMethod.enabled) {
    throw shippingError(
      422,
      "PAYMENT_METHOD_UNAVAILABLE",
      "The selected payment method is unavailable."
    );
  }

  return paymentMethod;
}

// INITIAL PAYMENT INFORMATION

export function getInitialPaymentDetails(method) {
  const paymentMethod = validatePaymentMethod(method);

  return {
    method: paymentMethod.value,
    label: paymentMethod.label,
    status: "pending",
    amountPaid: 0,
    requiresOnlinePayment: method !== "cod",
  };
}

// GENERATE IDEMPOTENCY KEY

export function generateIdempotencyKey() {
  return crypto.randomUUID();
}

// GENERATE SHA-256 HASH

export function createHash(value) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(value))
    .digest("hex");
}

// CREATE CART FINGERPRINT

export function createCartFingerprint(items) {
  const normalizedItems = items
    .map((item) => ({
      productId: String(item.productId),
      quantity: item.quantity,
    }))
    .sort((a, b) =>
      a.productId.localeCompare(b.productId)
    );

  return createHash(normalizedItems);
}

// CREATE PRICE FINGERPRINT

export function createPriceFingerprint(items) {
  const normalizedItems = items
    .map((item) => ({
      productId: String(item.productId),

      price: toCents(item.price),

      unitPrice: toCents(item.unitPrice),
    }))
    .sort((a, b) =>
      a.productId.localeCompare(b.productId)
    );

  return createHash(normalizedItems);
}

// CREATE ADDRESS FINGERPRINT

export function createAddressFingerprint(address) {
  return createHash({
    addressId: String(address._id),

    label: address.label || "",

    fullName: address.fullName || "",

    phone: address.phone || "",

    addressLine1: address.addressLine1 || "",

    addressLine2: address.addressLine2 || "",

    city: address.city || "",

    district: address.district || "",

    province: address.province || "",

    postalCode: address.postalCode || "",

    country: address.country || "",
  });
}

// CREATE SHIPPING FINGERPRINT

export function createShippingFingerprint(shipping) {
  return createHash({
    method: shipping.method,

    currency: shipping.currency,

    standardCharge: toCents(
      shipping.standardCharge
    ),

    shippingCharge: toCents(
      shipping.shippingCharge
    ),

    freeDeliveryEnabled:
      shipping.freeDeliveryEnabled,

    freeDeliveryThreshold:
      shipping.freeDeliveryThreshold === null
        ? null
        : toCents(
            shipping.freeDeliveryThreshold
          ),

    estimatedDeliveryDays:
      shipping.estimatedDeliveryDays,

    estimatedDeliveryDate:
      shipping.estimatedDeliveryDate,
  });
}

// CREATE TOTALS FINGERPRINT

export function createTotalsFingerprint(totals) {
  return createHash({
    originalSubtotal: toCents(
      totals.originalSubtotal
    ),

    productDiscount: toCents(
      totals.productDiscount
    ),

    subtotal: toCents(totals.subtotal),

    couponDiscount: toCents(
      totals.couponDiscount
    ),

    totalDiscount: toCents(
      totals.totalDiscount
    ),

    shippingCharge: toCents(
      totals.shippingCharge
    ),

    tax: toCents(totals.tax),

    grandTotal: toCents(
      totals.grandTotal
    ),
  });
}

// CREATE COMPLETE CHECKOUT SNAPSHOT

export function createCheckoutSnapshot({
  quote,
  address,
  paymentMethod,
}) {
  validatePaymentMethod(paymentMethod);

  return {
    addressId: String(address._id),

    paymentMethod,

    currency: quote.currency,

    cartFingerprint: createCartFingerprint(
      quote.items
    ),

    priceFingerprint: createPriceFingerprint(
      quote.items
    ),

    addressFingerprint: createAddressFingerprint(
      address
    ),

    shippingFingerprint: createShippingFingerprint(
      quote.shipping
    ),

    totalsFingerprint: createTotalsFingerprint(
      quote.totals
    ),

    subtotal: toCents(
      quote.totals.subtotal
    ),

    shippingCharge: toCents(
      quote.totals.shippingCharge
    ),

    grandTotal: toCents(
      quote.totals.grandTotal
    ),
  };
}

// GENERATE SIGNED CHECKOUT TOKEN

export function generateCheckoutToken({
  customerId,
  snapshot,
  idempotencyKey,
}) {
  return jwt.sign(
    {
      type: "checkout-preview",

      snapshot,

      idempotencyKey,
    },

    getCheckoutSecret(),

    {
      algorithm: "HS256",

      subject: String(customerId),

      issuer: "velora",

      audience: "velora-checkout",

      expiresIn: CHECKOUT_EXPIRY_SECONDS,
    }
  );
}

// VERIFY CHECKOUT TOKEN

export function verifyCheckoutToken(
  token,
  customerId
) {
  const secret = getCheckoutSecret();

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      secret,
      {
        algorithms: ["HS256"],

        issuer: "velora",

        audience: "velora-checkout",

        subject: String(customerId),
      }
    );
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw shippingError(
        409,
        "CHECKOUT_EXPIRED",
        "Your checkout preview has expired. Please refresh it."
      );
    }

    throw shippingError(
      400,
      "INVALID_CHECKOUT_TOKEN",
      "Invalid checkout preview token."
    );
  }

  if (
    decoded.type !== "checkout-preview" ||
    !decoded.snapshot ||
    !decoded.idempotencyKey
  ) {
    throw shippingError(
      400,
      "INVALID_CHECKOUT_TOKEN",
      "Invalid checkout preview information."
    );
  }

  return decoded;
}

// DETECT CHECKOUT CHANGES

export function detectCheckoutChanges(
  previous,
  current
) {
  const changes = [];

  if (
    previous.cartFingerprint !==
    current.cartFingerprint
  ) {
    changes.push({
      code: "CART_CHANGED",

      message:
        "Products or quantities in your cart have changed.",
    });
  }

  if (
    previous.priceFingerprint !==
    current.priceFingerprint
  ) {
    changes.push({
      code: "PRICE_CHANGED",

      message:
        "One or more product prices have changed.",
    });
  }

  if (
    previous.addressId !== current.addressId ||
    previous.addressFingerprint !==
      current.addressFingerprint
  ) {
    changes.push({
      code: "ADDRESS_CHANGED",

      message:
        "Your delivery address has changed.",
    });
  }

  if (
    previous.shippingFingerprint !==
    current.shippingFingerprint
  ) {
    changes.push({
      code: "SHIPPING_CHANGED",

      message:
        "Delivery charges or delivery information have changed.",
    });
  }

  if (
    previous.paymentMethod !==
    current.paymentMethod
  ) {
    changes.push({
      code: "PAYMENT_METHOD_CHANGED",

      message:
        "Your selected payment method has changed.",
    });
  }

  if (
    previous.currency !== current.currency ||
    previous.totalsFingerprint !==
      current.totalsFingerprint
  ) {
    changes.push({
      code: "TOTAL_CHANGED",

      message:
        "Your checkout total has changed.",

      previousTotal:
        previous.grandTotal / 100,

      currentTotal:
        current.grandTotal / 100,
    });
  }

  return changes;
}