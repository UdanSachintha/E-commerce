import crypto from "node:crypto";

import {
  shippingError,
} from "../../shipping/utils/shippingUtils.js";

// ORDER STATUS TRANSITIONS

export const ORDER_TRANSITIONS = Object.freeze({
  pending: ["confirmed", "cancelled"],

  confirmed: ["processing", "cancelled"],

  processing: ["shipped", "cancelled"],

  shipped: ["delivered"],

  delivered: [],

  cancelled: [],
});

// CANCELLABLE ORDER STATUSES

export const CANCELLABLE_STATUSES = [
  "pending",
  "confirmed",
  "processing",
];

// GENERATE ORDER NUMBER

export function generateOrderNumber() {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const parts = Object.fromEntries(
    date.map(({ type, value }) => [type, value])
  );

  const datePart =
    `${parts.year}${parts.month}${parts.day}`;

  const randomPart = crypto
    .randomBytes(8)
    .toString("hex")
    .toUpperCase();

  return `VEL-${datePart}-${randomPart}`;
}

// GENERATE REQUEST HASH

export function createOrderRequestHash({
  customerId,
  checkoutToken,
  idempotencyKey,
}) {
  return crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        customerId: String(customerId),
        checkoutToken,
        idempotencyKey,
      })
    )
    .digest("hex");
}

// VERIFY IDEMPOTENT REQUEST

export function assertMatchingRequest(
  order,
  requestHash
) {
  if (order.requestHash !== requestHash) {
    throw shippingError(
      409,
      "IDEMPOTENCY_CONFLICT",
      "This checkout key was used for a different request."
    );
  }
}

// VALIDATE ORDER STATUS TRANSITION

export function validateOrderTransition(
  currentStatus,
  nextStatus
) {
  if (currentStatus === nextStatus) {
    return false;
  }

  const allowed =
    ORDER_TRANSITIONS[currentStatus] || [];

  if (!allowed.includes(nextStatus)) {
    throw shippingError(
      409,
      "INVALID_ORDER_TRANSITION",
      `Cannot change order status from ${currentStatus} to ${nextStatus}.`
    );
  }

  return true;
}

// VALIDATE ORDER QUANTITY

export function validateOrderQuantity(quantity) {
  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  ) {
    throw shippingError(
      400,
      "INVALID_ORDER_QUANTITY",
      "Order quantity must be a positive integer."
    );
  }

  return quantity;
}

// GROUP PRODUCT QUANTITIES

export function groupOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw shippingError(
      400,
      "CART_EMPTY",
      "Your shopping cart is empty."
    );
  }

  const products = new Map();

  for (const item of items) {
    const productId = String(
      item.productId || item.product
    );

    if (!/^[a-f0-9]{24}$/i.test(productId)) {
      throw shippingError(
        400,
        "INVALID_PRODUCT",
        "Invalid order product."
      );
    }

    const quantity =
      validateOrderQuantity(item.quantity);

    const total =
      (products.get(productId) || 0) + quantity;

    validateOrderQuantity(total);

    products.set(productId, total);
  }

  return [...products.entries()]
    .map(([productId, quantity]) => ({
      productId,
      quantity,
    }))
    .sort((a, b) =>
      a.productId.localeCompare(b.productId)
    );
}

// CREATE HISTORICAL ITEM SNAPSHOTS

export function createOrderItems(items) {
  return items.map((item) => ({
    product: item.productId,

    name: item.name,

    slug: item.slug,

    sku: item.sku,

    image: item.image || "",

    quantity: validateOrderQuantity(
      item.quantity
    ),

    price: item.price,

    salePrice: item.salePrice ?? null,

    unitPrice: item.unitPrice,

    originalSubtotal: item.originalSubtotal,

    discount: item.discount,

    subtotal: item.subtotal,
  }));
}

// CREATE ORDER RESPONSE

export function formatPlacedOrder(order) {
  return {
    _id: String(order._id),

    orderNumber: order.orderNumber,

    orderStatus: order.orderStatus,

    items: order.items,

    deliveryAddress: order.deliveryAddress,

    shipping: order.shipping,

    totals: order.totals,

    currency: order.currency,

    payment: {
      method: order.payment.method,

      status: order.payment.status,

      amountPaid: order.payment.amountPaid,

      amountDue: Math.max(
        0,
        order.totals.grandTotal -
          order.payment.amountPaid
      ),
    },

    createdAt: order.createdAt,

    cancelledAt: order.cancelledAt,
  };
}

// DETECT DUPLICATE KEY ERRORS

export function isDuplicateKeyError(error) {
  return error?.code === 11000;
}

// DETECT UNCERTAIN TRANSACTION OUTCOMES

export function isUnknownCommitResult(error) {
  return Boolean(
    error?.hasErrorLabel?.(
      "UnknownTransactionCommitResult"
    )
  );
}
