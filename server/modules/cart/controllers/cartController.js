import mongoose from "mongoose";

import Cart, {
  MAX_CART_ITEMS,
  MAX_ITEM_QUANTITY,
} from "../models/Cart.js";

import Product from "../../catalog/models/Product.js";
import Category from "../../catalog/models/Category.js";

import {
  createCheckoutToken,
  verifyCheckoutToken,
} from "../../checkout/utils/cartCheckoutToken.js";

const MAX_UPDATE_ATTEMPTS = 3;

// CREATE HTTP ERROR

function httpError(status, message) {
  const error = new Error(message);

  error.status = status;

  return error;
}

// HANDLE CONTROLLER ERRORS

function handleError(error, res, next) {
  if (error.status) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Cart validation failed.",

      errors: Object.values(error.errors).map(
        (item) => ({
          field: item.path,
          message: item.message,
        })
      ),
    });
  }

  if (
    error.name === "VersionError" ||
    error.name === "DocumentNotFoundError" ||
    error.code === 11000
  ) {
    return res.status(409).json({
      success: false,
      message:
        "Your cart was modified by another request. Please try again.",
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid product or cart identifier.",
    });
  }

  return next(error);
}

// ROUND MONEY

function roundMoney(value) {
  return Math.round(Number(value) * 100) / 100;
}

// CONVERT MONEY TO CENTS

function toCents(value) {
  return Math.round(Number(value) * 100);
}

// VALIDATE PRODUCT ID

function normalizeProductId(productId) {
  if (
    typeof productId !== "string" ||
    !mongoose.isObjectIdOrHexString(productId)
  ) {
    throw httpError(400, "Invalid product ID.");
  }

  return productId.toLowerCase();
}

// VALIDATE QUANTITY

function validateQuantity(quantity) {
  if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_ITEM_QUANTITY
  ) {
    throw httpError(
      400,
      `Quantity must be an integer between 1 and ${MAX_ITEM_QUANTITY}.`
    );
  }
}

// CHECK ACTIVE CATEGORIES AND ANCESTORS

async function getActiveCategoryIds() {
  const categories = await Category.find()
    .select("_id parentCategory isActive")
    .lean();

  const categoryMap = new Map(
    categories.map((category) => [
      String(category._id),
      category,
    ])
  );

  const cache = new Map();

  function isCategoryActive(categoryId, visited = new Set()) {
    const id = String(categoryId);

    if (cache.has(id)) {
      return cache.get(id);
    }

    if (visited.has(id)) {
      return false;
    }

    const category = categoryMap.get(id);

    if (!category || !category.isActive) {
      cache.set(id, false);
      return false;
    }

    visited.add(id);

    const active = category.parentCategory
      ? isCategoryActive(
          category.parentCategory,
          visited
        )
      : true;

    cache.set(id, active);

    return active;
  }

  return new Set(
    categories
      .filter((category) =>
        isCategoryActive(category._id)
      )
      .map((category) => String(category._id))
  );
}

// FIND PRODUCT FOR CART

async function findAvailableProduct(productId) {
  const product = await Product.findById(
    productId
  ).select(
    "name slug sku price salePrice stock images category isActive"
  );

  if (!product) {
    throw httpError(404, "Product not found.");
  }

  if (!product.isActive) {
    throw httpError(
      409,
      "This product is no longer available."
    );
  }

  const activeCategoryIds =
    await getActiveCategoryIds();

  if (
    !activeCategoryIds.has(
      String(product.category)
    )
  ) {
    throw httpError(
      409,
      "This product is currently unavailable."
    );
  }

  return product;
}

// VALIDATE AVAILABLE STOCK

function validateStock(product, quantity) {
  if (product.stock <= 0) {
    throw httpError(
      409,
      `${product.name} is currently out of stock.`
    );
  }

  if (quantity > product.stock) {
    throw httpError(
      409,
      `Only ${product.stock} unit(s) of ${product.name} are available.`
    );
  }
}

// GET CURRENT PRODUCT PRICE

function getEffectivePrice(product) {
  const price = Number(product.price);

  const salePrice =
    product.salePrice === null ||
    product.salePrice === undefined
      ? null
      : Number(product.salePrice);

  if (
    salePrice !== null &&
    Number.isFinite(salePrice) &&
    salePrice > 0 &&
    salePrice < price
  ) {
    return roundMoney(salePrice);
  }

  return roundMoney(price);
}

// GET PRIMARY PRODUCT IMAGE

function getPrimaryImage(product) {
  const images = product.images || [];

  const primaryImage = images.find(
    (image) => image.isPrimary
  );

  return (
    primaryImage?.url ||
    images[0]?.url ||
    ""
  );
}

// EMPTY CART RESPONSE

function emptyCart() {
  return {
    _id: null,
    items: [],
    totalItems: 0,
    uniqueItems: 0,
    availableItems: 0,
    unavailableItems: 0,
    originalSubtotal: 0,
    subtotal: 0,
    savings: 0,
    currency: "LKR",
    isEmpty: true,
    canCheckout: false,
    updatedAt: null,
  };
}

// FORMAT CART WITH CURRENT PRODUCT DATA

async function formatCart(cart) {
  if (!cart) {
    return emptyCart();
  }

  const productIds = cart.items.map(
    (item) => item.product
  );

  const [products, activeCategoryIds] =
    await Promise.all([
      Product.find({
        _id: { $in: productIds },
      })
        .select(
          "name slug sku price salePrice stock images category isActive"
        )
        .lean(),

      getActiveCategoryIds(),
    ]);

  const productMap = new Map(
    products.map((product) => [
      String(product._id),
      product,
    ])
  );

  let subtotalCents = 0;
  let originalSubtotalCents = 0;
  let totalItems = 0;
  let availableItems = 0;
  let unavailableItems = 0;

  const items = cart.items.map((item) => {
    const productId = String(item.product);

    const product = productMap.get(productId);

    const quantity = item.quantity;

    totalItems += quantity;

    // PRODUCT WAS DELETED

    if (!product) {
      unavailableItems += 1;

      return {
        productId,
        name: "Unavailable product",
        slug: null,
        sku: null,
        image: "",
        quantity,
        stock: 0,
        maxQuantity: 0,
        price: null,
        salePrice: null,
        effectivePrice: null,
        lineTotal: 0,
        savings: 0,
        isAvailable: false,
        availabilityStatus: "deleted",
        availabilityMessage:
          "This product has been removed from the store.",
        addedAt: item.addedAt,
      };
    }

    const price = roundMoney(product.price);

    const effectivePrice =
      getEffectivePrice(product);

    const originalLineCents =
      toCents(price) * quantity;

    const lineCents =
      toCents(effectivePrice) * quantity;

    const savingsCents =
      originalLineCents - lineCents;

    const categoryActive =
      activeCategoryIds.has(
        String(product.category)
      );

    let isAvailable = true;

    let availabilityStatus = "available";

    let availabilityMessage = "";

    if (!product.isActive || !categoryActive) {
      isAvailable = false;

      availabilityStatus = "inactive";

      availabilityMessage =
        "This product is currently unavailable.";
    } else if (product.stock <= 0) {
      isAvailable = false;

      availabilityStatus = "out-of-stock";

      availabilityMessage =
        "This product is out of stock.";
    } else if (quantity > product.stock) {
      isAvailable = false;

      availabilityStatus =
        "insufficient-stock";

      availabilityMessage =
        `Only ${product.stock} unit(s) are available.`;
    }

    if (isAvailable) {
      availableItems += 1;

      subtotalCents += lineCents;

      originalSubtotalCents +=
        originalLineCents;
    } else {
      unavailableItems += 1;
    }

    return {
      productId,

      name: product.name,

      slug: product.slug,

      sku: product.sku,

      image: getPrimaryImage(product),

      quantity,

      stock: product.stock,

      maxQuantity:
        product.isActive && categoryActive
          ? Math.min(
              Math.max(product.stock, 0),
              MAX_ITEM_QUANTITY
            )
          : 0,

      price,

      salePrice:
        effectivePrice < price
          ? effectivePrice
          : null,

      effectivePrice,

      lineTotal: lineCents / 100,

      savings: savingsCents / 100,

      isAvailable,

      availabilityStatus,

      availabilityMessage,

      addedAt: item.addedAt,
    };
  });

  return {
    _id: cart._id,

    items,

    totalItems,

    uniqueItems: items.length,

    availableItems,

    unavailableItems,

    originalSubtotal:
      originalSubtotalCents / 100,

    subtotal: subtotalCents / 100,

    savings:
      (originalSubtotalCents -
        subtotalCents) /
      100,

    currency: "LKR",

    isEmpty: items.length === 0,

    canCheckout:
      items.length > 0 &&
      unavailableItems === 0,

    updatedAt: cart.updatedAt,
  };
}

// HANDLE CONCURRENT CART UPDATES

async function mutateCart(
  customerId,
  mutation,
  { createIfMissing = true } = {}
) {
  for (
    let attempt = 0;
    attempt < MAX_UPDATE_ATTEMPTS;
    attempt += 1
  ) {
    try {
      const cart = createIfMissing
        ? await Cart.findOrCreate(customerId)
        : await Cart.findOne({
            customer: customerId,
          });

      if (!cart) {
        return null;
      }

      await mutation(cart);

      if (cart.isModified()) {
        await cart.save();
      }

      return cart;
    } catch (error) {
      const retryable =
        error.name === "VersionError" ||
        error.name === "DocumentNotFoundError" ||
        error.code === 11000;

      if (
        !retryable ||
        attempt === MAX_UPDATE_ATTEMPTS - 1
      ) {
        throw error;
      }
    }
  }

  throw httpError(
    409,
    "Unable to update cart. Please try again."
  );
}

// GET CUSTOMER CART
// GET /api/cart

export async function getCart(req, res, next) {
  try {
    const cart = await Cart.findOne({
      customer: req.user._id,
    });

    const formattedCart = await formatCart(cart);

    return res.status(200).json({
      success: true,
      cart: formattedCart,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// GET CART COUNT
// GET /api/cart/count

export async function getCartCount(
  req,
  res,
  next
) {
  try {
    const cart = await Cart.findOne({
      customer: req.user._id,
    }).select("items.quantity");

    return res.status(200).json({
      success: true,

      totalItems: cart?.totalItems || 0,

      uniqueItems: cart?.uniqueItems || 0,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ADD PRODUCT TO CART
// POST /api/cart/items

export async function addCartItem(
  req,
  res,
  next
) {
  try {
    const productId = normalizeProductId(
      req.body.productId
    );

    const quantity = req.body.quantity ?? 1;

    validateQuantity(quantity);

    const cart = await mutateCart(
      req.user._id,

      async (currentCart) => {
        const product =
          await findAvailableProduct(productId);

        const existingItem =
          currentCart.findItem(productId);

        const requestedQuantity =
          (existingItem?.quantity || 0) +
          quantity;

        validateQuantity(requestedQuantity);

        validateStock(
          product,
          requestedQuantity
        );

        if (existingItem) {
          existingItem.quantity =
            requestedQuantity;
        } else {
          if (
            currentCart.items.length >=
            MAX_CART_ITEMS
          ) {
            throw httpError(
              400,
              `Your cart cannot contain more than ${MAX_CART_ITEMS} different products.`
            );
          }

          currentCart.items.push({
            product: productId,
            quantity,
          });
        }
      }
    );

    const formattedCart = await formatCart(cart);

    return res.status(200).json({
      success: true,

      message:
        "Product added to cart successfully.",

      cart: formattedCart,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// UPDATE CART ITEM QUANTITY
// PATCH /api/cart/items/:productId

export async function updateCartItem(
  req,
  res,
  next
) {
  try {
    const productId = normalizeProductId(
      req.params.productId
    );

    const { quantity } = req.body;

    validateQuantity(quantity);

    const cart = await mutateCart(
      req.user._id,

      async (currentCart) => {
        const item =
          currentCart.findItem(productId);

        if (!item) {
          throw httpError(
            404,
            "Product is not in your cart."
          );
        }

        const product =
          await findAvailableProduct(productId);

        validateStock(product, quantity);

        item.quantity = quantity;
      },

      {
        createIfMissing: false,
      }
    );

    if (!cart) {
      throw httpError(
        404,
        "Shopping cart not found."
      );
    }

    const formattedCart = await formatCart(cart);

    return res.status(200).json({
      success: true,

      message:
        "Cart quantity updated successfully.",

      cart: formattedCart,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// REMOVE CART ITEM
// DELETE /api/cart/items/:productId

export async function removeCartItem(
  req,
  res,
  next
) {
  try {
    const productId = normalizeProductId(
      req.params.productId
    );

    const cart = await mutateCart(
      req.user._id,

      async (currentCart) => {
        const removed =
          currentCart.removeItem(productId);

        if (!removed) {
          throw httpError(
            404,
            "Product is not in your cart."
          );
        }
      },

      {
        createIfMissing: false,
      }
    );

    if (!cart) {
      throw httpError(
        404,
        "Shopping cart not found."
      );
    }

    const formattedCart = await formatCart(cart);

    return res.status(200).json({
      success: true,

      message:
        "Product removed from cart successfully.",

      cart: formattedCart,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// CLEAR CUSTOMER CART
// DELETE /api/cart

export async function clearCart(
  req,
  res,
  next
) {
  try {
    const cart = await mutateCart(
      req.user._id,

      async (currentCart) => {
        if (currentCart.items.length > 0) {
          currentCart.clearItems();
        }
      },

      {
        createIfMissing: false,
      }
    );

    return res.status(200).json({
      success: true,

      message:
        "Shopping cart cleared successfully.",

      cart: await formatCart(cart),
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// COMPARE CUSTOMER-REVIEWED CART WITH CURRENT CART

function compareCartItems(expectedItems, cart) {
  const currentItems = new Map(
    cart.items.map((item) => [
      String(item.productId),
      item,
    ])
  );

  const expectedMap = new Map(
    expectedItems.map((item) => [
      String(item.productId),
      item,
    ])
  );

  const priceChanges = [];

  const quantityChanges = [];

  const removedItems = [];

  const addedItems = [];

  for (const expected of expectedItems) {
    const productId = String(expected.productId);

    const current = currentItems.get(productId);

    if (!current) {
      removedItems.push({
        productId,
      });

      continue;
    }

    if (
      current.effectivePrice !== null &&
      expected.effectivePrice !==
        current.effectivePrice
    ) {
      priceChanges.push({
        productId,

        name: current.name,

        previousPrice: expected.effectivePrice,

        currentPrice: current.effectivePrice,

        difference:
          current.effectivePrice -
          expected.effectivePrice,
      });
    }

    if (
      expected.quantity !== current.quantity
    ) {
      quantityChanges.push({
        productId,

        name: current.name,

        previousQuantity: expected.quantity,

        currentQuantity: current.quantity,
      });
    }
  }

  for (const current of cart.items) {
    if (
      !expectedMap.has(
        String(current.productId)
      )
    ) {
      addedItems.push({
        productId: current.productId,

        name: current.name,

        quantity: current.quantity,
      });
    }
  }

  return {
    priceChanges,

    quantityChanges,

    removedItems,

    addedItems,

    hasChanges:
      priceChanges.length > 0 ||
      quantityChanges.length > 0 ||
      removedItems.length > 0 ||
      addedItems.length > 0,
  };
}

// VALIDATE CHECKOUT ELIGIBILITY

export async function validateCartCheckout(
  req,
  res,
  next
) {
  try {
    const customerId = req.user._id;

    const cartDocument =
      await Cart.findOrCreate(customerId);

    const cart = await formatCart(cartDocument);

    const changes = compareCartItems(
      req.body.expectedItems,
      cart
    );

    const unavailableItems = cart.items
      .filter((item) => !item.isAvailable)
      .map((item) => ({
        productId: item.productId,

        name: item.name,

        quantity: item.quantity,

        maxQuantity: item.maxQuantity,

        status: item.availabilityStatus,

        message: item.availabilityMessage,
      }));

    if (cart.items.length === 0) {
      return res.status(409).json({
        success: false,

        code: "CART_EMPTY",

        message: "Your shopping cart is empty.",

        cart,

        changes,

        unavailableItems,
      });
    }

    if (
      !cart.canCheckout ||
      unavailableItems.length > 0
    ) {
      return res.status(409).json({
        success: false,

        code: "CART_UNAVAILABLE_ITEMS",

        message:
          "Update or remove unavailable products before checkout.",

        cart,

        changes,

        unavailableItems,
      });
    }

    if (changes.hasChanges) {
      return res.status(409).json({
        success: false,

        code: "CART_CHANGED",

        message:
          "Your cart has changed. Review the updated prices and quantities.",

        cart,

        changes,

        unavailableItems,
      });
    }

    const quotation = createCheckoutToken(
      customerId,
      cart
    );

    return res.status(200).json({
      success: true,

      message:
        "Shopping cart validated successfully.",

      cart,

      changes,

      checkout: {
        eligible: true,

        token: quotation.token,

        expiresAt: quotation.expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

// VERIFY AN EXISTING CHECKOUT QUOTATION

export async function verifyCartCheckout(
  req,
  res,
  next
) {
  try {
    const customerId = req.user._id;

    const cartDocument =
      await Cart.findOrCreate(customerId);

    const cart = await formatCart(cartDocument);

    const valid = verifyCheckoutToken(
      req.body.token,
      customerId,
      cart
    );

    if (!valid) {
      return res.status(409).json({
        success: false,

        code: "CHECKOUT_QUOTE_INVALID",

        message:
          "Your checkout quotation has expired or your cart has changed. Please review your cart again.",

        cart,
      });
    }

    return res.status(200).json({
      success: true,

      message:
        "Checkout quotation is valid.",

      cart,

      checkout: {
        eligible: true,
      },
    });
  } catch (error) {
    next(error);
  }
}