import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Address from "../models/Address.js";
import StoreSettings from "../models/StoreSettings.js";

import {
  shippingError,
  toCents,
  fromCents,
  validateStoreAvailability,
  validateDeliveryAddress,
  calculateShippingQuote,
} from "../utils/shippingUtils.js";

// GET STORE SETTINGS

export async function getShippingSettings(
  session = null
) {
  const query = StoreSettings.findOne({
    key: "global",
  });

  if (session) {
    query.session(session);
  }

  const settings = await query.lean();

  validateStoreAvailability(settings);

  return settings;
}

// GET CUSTOMER DELIVERY ADDRESS

export async function getCustomerDeliveryAddress(
  customerId,
  addressId,
  session = null
) {
  const query = Address.findOne({
    customer: customerId,
  });

  if (session) {
    query.session(session);
  }

  const addressBook = await query;

  const address =
    addressBook?.addresses.id(addressId);

  validateDeliveryAddress(address);

  return address.toObject();
}

// CHECK CATEGORY AND PARENT CATEGORIES

function isCategoryAvailable(
  categoryId,
  categoryMap
) {
  const visited = new Set();

  let currentId = String(categoryId);

  while (currentId) {
    if (visited.has(currentId)) {
      return false;
    }

    visited.add(currentId);

    const category =
      categoryMap.get(currentId);

    if (
      !category ||
      !category.isActive
    ) {
      return false;
    }

    currentId = category.parentCategory
      ? String(category.parentCategory)
      : null;
  }

  return true;
}

// CALCULATE CURRENT CART TOTALS

export async function calculateCurrentCartTotals(
  customerId,
  session = null
) {
  const cartQuery = Cart.findOne({
    customer: customerId,
  });

  if (session) {
    cartQuery.session(session);
  }

  const cart = await cartQuery.lean();

  if (!cart || cart.items.length === 0) {
    throw shippingError(
      400,
      "CART_EMPTY",
      "Your shopping cart is empty."
    );
  }

  const productIds = cart.items.map(
    (item) => item.product
  );

  const productQuery = Product.find({
    _id: { $in: productIds },
  }).select(
    "name sku slug price salePrice stock " +
      "isActive category images"
  );

  if (session) {
    productQuery.session(session);
  }

  const products = await productQuery.lean();

  const categoryQuery = Category.find()
    .select("_id isActive parentCategory");

  if (session) {
    categoryQuery.session(session);
  }

  const categories =
    await categoryQuery.lean();

  const productMap = new Map(
    products.map((product) => [
      String(product._id),
      product,
    ])
  );

  const categoryMap = new Map(
    categories.map((category) => [
      String(category._id),
      category,
    ])
  );

  const items = [];

  const issues = [];

  const visitedProducts = new Set();

  let originalSubtotalCents = 0;

  let subtotalCents = 0;

  let totalQuantity = 0;

  for (const cartItem of cart.items) {
    const productId = String(
      cartItem.product
    );

    const product =
      productMap.get(productId);

    const quantity = cartItem.quantity;

    if (visitedProducts.has(productId)) {
      issues.push({
        productId,
        code: "DUPLICATE_CART_ITEM",
        message:
          "Duplicate products exist in your cart.",
      });

      continue;
    }

    visitedProducts.add(productId);

    // PRODUCT AVAILABILITY

    if (
      !product ||
      !product.isActive ||
      !isCategoryAvailable(
        product.category,
        categoryMap
      )
    ) {
      issues.push({
        productId,

        code: "PRODUCT_UNAVAILABLE",

        message: product
          ? `${product.name} is unavailable.`
          : "A product in your cart no longer exists.",
      });

      continue;
    }

    // QUANTITY VALIDATION

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      issues.push({
        productId,

        code: "INVALID_QUANTITY",

        message:
          `Invalid quantity for ${product.name}.`,
      });

      continue;
    }

    // STOCK VALIDATION

    if (product.stock < quantity) {
      issues.push({
        productId,

        name: product.name,

        code: "INSUFFICIENT_STOCK",

        requestedQuantity: quantity,

        availableQuantity: product.stock,

        message:
          `Only ${product.stock} units of ` +
          `${product.name} are available.`,
      });

      continue;
    }

    // CURRENT PRODUCT PRICE

    const priceCents = toCents(
      product.price
    );

    const hasSalePrice =
      typeof product.salePrice === "number" &&
      product.salePrice > 0 &&
      product.salePrice < product.price;

    const unitPriceCents = hasSalePrice
      ? toCents(product.salePrice)
      : priceCents;

    const originalLineTotalCents =
      priceCents * quantity;

    const lineTotalCents =
      unitPriceCents * quantity;

    originalSubtotalCents +=
      originalLineTotalCents;

    subtotalCents += lineTotalCents;

    totalQuantity += quantity;

    if (
      !Number.isSafeInteger(
        originalSubtotalCents
      ) ||
      !Number.isSafeInteger(subtotalCents)
    ) {
      throw shippingError(
        400,
        "CART_TOTAL_TOO_LARGE",
        "Cart total exceeds supported limits."
      );
    }

    const primaryImage =
      product.images?.find(
        (image) => image.isPrimary
      ) || product.images?.[0];

    items.push({
      productId,

      name: product.name,

      slug: product.slug,

      sku: product.sku,

      image: primaryImage?.url || "",

      quantity,

      price: fromCents(priceCents),

      salePrice: hasSalePrice
        ? product.salePrice
        : null,

      unitPrice: fromCents(
        unitPriceCents
      ),

      originalSubtotal: fromCents(
        originalLineTotalCents
      ),

      discount: fromCents(
        originalLineTotalCents -
          lineTotalCents
      ),

      subtotal: fromCents(
        lineTotalCents
      ),
    });
  }

  // REJECT INVALID CART

  if (issues.length > 0) {
    const error = shippingError(
      409,
      "CART_VALIDATION_FAILED",
      "Some products in your cart require attention."
    );

    error.issues = issues;

    throw error;
  }

  return {
    items,

    itemCount: items.length,

    totalQuantity,

    originalSubtotal: fromCents(
      originalSubtotalCents
    ),

    productDiscount: fromCents(
      originalSubtotalCents -
        subtotalCents
    ),

    subtotal: fromCents(
      subtotalCents
    ),
  };
}

// BUILD COMPLETE SHIPPING QUOTE

export async function buildShippingQuote({
  customerId,
  addressId,
  session = null,
  includeAddress = false,
}) {
  const settings =
    await getShippingSettings(session);

  const address =
    await getCustomerDeliveryAddress(
      customerId,
      addressId,
      session
    );

  const cart =
    await calculateCurrentCartTotals(
      customerId,
      session
    );

  const shipping = calculateShippingQuote({
    subtotal: cart.subtotal,
    settings,
    address,
  });

  // Coupon and tax modules are not yet implemented.

  const couponDiscount = 0;

  const tax = 0;

  const grandTotal = fromCents(
    toCents(cart.subtotal) +
      toCents(shipping.shippingCharge)
  );

  return {
  ...(includeAddress
    ? { deliveryAddress: address }
    : {}),

  currency: "LKR",

  items: cart.items,

  itemCount: cart.itemCount,

  totalQuantity: cart.totalQuantity,

  shipping,

  totals: {
    originalSubtotal:
      cart.originalSubtotal,

    productDiscount:
      cart.productDiscount,

    subtotal: cart.subtotal,

    couponDiscount,

    totalDiscount:
      cart.productDiscount,

    shippingCharge:
      shipping.shippingCharge,

    tax,

    grandTotal,
  },
};
}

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
