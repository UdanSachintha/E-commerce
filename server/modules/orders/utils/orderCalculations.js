export const MAX_ORDER_AMOUNT = 1_000_000_000;

export const MAX_ORDER_QUANTITY = 100;

export const MAX_ORDER_ITEMS = 100;

// VALIDATE MONETARY VALUE

export function isValidMoney(value) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > MAX_ORDER_AMOUNT
  ) {
    return false;
  }

  return (
    Math.abs(
      value * 100 -
      Math.round(value * 100)
    ) < 0.0001
  );
}

// CONVERT RUPEES TO CENTS

export function toCents(value) {
  if (!isValidMoney(value)) {
    throw new Error("Invalid monetary value.");
  }

  return Math.round(value * 100);
}

// CONVERT CENTS TO RUPEES

export function fromCents(value) {
  if (
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > MAX_ORDER_AMOUNT * 100
  ) {
    throw new Error("Invalid monetary amount.");
  }

  return value / 100;
}

// CALCULATE ITEM TOTALS

export function calculateItemTotals({
  price,
  salePrice = null,
  quantity,
}) {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_ORDER_QUANTITY
  ) {
    throw new Error("Invalid order quantity.");
  }

  const priceCents = toCents(price);

  if (priceCents <= 0) {
    throw new Error("Product price must be positive.");
  }

  let unitPriceCents = priceCents;

  if (salePrice !== null && salePrice !== undefined) {
    const salePriceCents = toCents(salePrice);

    if (
      salePriceCents <= 0 ||
      salePriceCents >= priceCents
    ) {
      throw new Error("Invalid product sale price.");
    }

    unitPriceCents = salePriceCents;
  }

  const originalSubtotalCents =
    priceCents * quantity;

  const subtotalCents =
    unitPriceCents * quantity;

  const discountCents =
    originalSubtotalCents - subtotalCents;

  return {
    unitPrice: fromCents(unitPriceCents),

    originalSubtotal: fromCents(
      originalSubtotalCents
    ),

    discount: fromCents(discountCents),

    subtotal: fromCents(subtotalCents),
  };
}

// CALCULATE COMPLETE ORDER TOTALS

export function calculateOrderTotals({
  items,
  shippingCharge = 0,
  couponDiscount = 0,
  tax = 0,
}) {
  if (
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > MAX_ORDER_ITEMS
  ) {
    throw new Error("Invalid order items.");
  }

  let originalSubtotalCents = 0;

  let productDiscountCents = 0;

  let subtotalCents = 0;

  let totalQuantity = 0;

  for (const item of items) {
    const totals = calculateItemTotals({
      price: item.price,
      salePrice: item.salePrice,
      quantity: item.quantity,
    });

    originalSubtotalCents += toCents(
      totals.originalSubtotal
    );

    productDiscountCents += toCents(
      totals.discount
    );

    subtotalCents += toCents(
      totals.subtotal
    );

    totalQuantity += item.quantity;
  }

  const shippingCents =
    toCents(shippingCharge);

  const couponCents =
    toCents(couponDiscount);

  const taxCents =
    toCents(tax);

  if (couponCents > subtotalCents) {
    throw new Error(
      "Coupon discount cannot exceed subtotal."
    );
  }

  const totalDiscountCents =
    productDiscountCents + couponCents;

  const grandTotalCents =
    subtotalCents -
    couponCents +
    shippingCents +
    taxCents;

  return {
    originalSubtotal: fromCents(
      originalSubtotalCents
    ),

    productDiscount: fromCents(
      productDiscountCents
    ),

    subtotal: fromCents(
      subtotalCents
    ),

    couponDiscount: fromCents(
      couponCents
    ),

    totalDiscount: fromCents(
      totalDiscountCents
    ),

    shippingCharge: fromCents(
      shippingCents
    ),

    tax: fromCents(
      taxCents
    ),

    grandTotal: fromCents(
      grandTotalCents
    ),

    totalItems: items.length,

    totalQuantity,
  };
}