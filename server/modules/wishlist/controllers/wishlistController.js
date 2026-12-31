import mongoose from "mongoose";

import Wishlist, {
  MAX_WISHLIST_ITEMS,
} from "../models/Wishlist.js";

import Product from "../../catalog/models/Product.js";
import Category from "../../catalog/models/Category.js";

const MAX_RETRIES = 3;

// CUSTOM HTTP ERROR

function httpError(status, message) {
  const error = new Error(message);

  error.status = status;

  return error;
}

// ERROR HANDLING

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
      message: error.message,
    });
  }

  if (error.name === "VersionError") {
    return res.status(409).json({
      success: false,
      message:
        "Your wishlist has changed. Refresh and try again.",
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID.",
    });
  }

  next(error);
}

// GET ACTIVE CATEGORIES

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

  function isActive(id, visited = new Set()) {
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

    const nextVisited = new Set(visited);

    nextVisited.add(id);

    const active = category.parentCategory
      ? isActive(
          String(category.parentCategory),
          nextVisited
        )
      : true;

    cache.set(id, active);

    return active;
  }

  return new Set(
    categories
      .filter((category) =>
        isActive(String(category._id))
      )
      .map((category) => String(category._id))
  );
}

// FORMAT WISHLIST

async function formatWishlist(wishlist) {
  const productIds = wishlist.items.map(
    (item) => item.product
  );

  const [products, activeCategoryIds] =
    await Promise.all([
      Product.find({
        _id: {
          $in: productIds,
        },
      })
        .select(
          "name slug sku category price salePrice stock lowStockThreshold images isActive"
        )
        .populate("category", "name slug"),

      getActiveCategoryIds(),
    ]);

  const productMap = new Map(
    products.map((product) => [
      String(product._id),
      product,
    ])
  );

  const items = wishlist.items.map((item) => {
    const productId = String(item.product);

    const product = productMap.get(productId);

    // DELETED PRODUCT

    if (!product) {
      return {
        productId,

        name: "Product no longer available",

        slug: null,

        sku: null,

        category: null,

        image: null,

        price: null,

        salePrice: null,

        effectivePrice: null,

        stock: 0,

        isAvailable: false,

        availabilityStatus: "deleted",

        availabilityMessage:
          "This product has been removed from the store.",

        addedAt: item.addedAt,
      };
    }

    const categoryId = product.category
      ? String(product.category._id)
      : null;

    const isVisible =
      product.isActive &&
      activeCategoryIds.has(categoryId);

    // INACTIVE PRODUCT OR CATEGORY

    if (!isVisible) {
      return {
        productId,

        name: "Unavailable product",

        slug: null,

        sku: null,

        category: null,

        image: null,

        price: null,

        salePrice: null,

        effectivePrice: null,

        stock: 0,

        isAvailable: false,

        availabilityStatus: "unavailable",

        availabilityMessage:
          "This product is currently unavailable.",

        addedAt: item.addedAt,
      };
    }

    const price = product.price;

    const salePrice =
      product.salePrice != null &&
      product.salePrice < price
        ? product.salePrice
        : null;

    const effectivePrice =
      salePrice ?? price;

    const image =
      product.images?.find(
        (image) => image.isPrimary
      )?.url ||
      product.images?.[0]?.url ||
      null;

    const isAvailable = product.stock > 0;

    let availabilityStatus = "in-stock";

    let availabilityMessage = "In Stock";

    if (product.stock === 0) {
      availabilityStatus = "out-of-stock";

      availabilityMessage = "Out of Stock";
    } else if (
      product.stock <= product.lowStockThreshold
    ) {
      availabilityStatus = "low-stock";

      availabilityMessage =
        `Only ${product.stock} left`;
    }

    return {
      productId,

      name: product.name,

      slug: product.slug,

      sku: product.sku,

      category: product.category
        ? {
            id: product.category._id,
            name: product.category.name,
            slug: product.category.slug,
          }
        : null,

      image,

      price,

      salePrice,

      effectivePrice,

      stock: product.stock,

      isAvailable,

      availabilityStatus,

      availabilityMessage,

      addedAt: item.addedAt,
    };
  });

  items.sort(
    (a, b) =>
      new Date(b.addedAt) -
      new Date(a.addedAt)
  );

  return {
    _id: wishlist._id,

    items,

    totalItems: items.length,

    availableItems: items.filter(
      (item) => item.isAvailable
    ).length,

    unavailableItems: items.filter(
      (item) => !item.isAvailable
    ).length,

    isEmpty: items.length === 0,

    currency: "LKR",

    updatedAt: wishlist.updatedAt,
  };
}

// CONCURRENT UPDATE HANDLER

async function mutateWishlist(
  customerId,
  mutation
) {
  for (
    let attempt = 0;
    attempt < MAX_RETRIES;
    attempt++
  ) {
    const wishlist =
      await Wishlist.findOrCreate(customerId);

    const changed = await mutation(wishlist);

    if (!changed) {
      return wishlist;
    }

    try {
      await wishlist.save();

      return wishlist;
    } catch (error) {
      if (
        error.name === "VersionError" &&
        attempt < MAX_RETRIES - 1
      ) {
        continue;
      }

      throw error;
    }
  }

  throw httpError(
    409,
    "Wishlist update conflict. Please try again."
  );
}

// GET CUSTOMER WISHLIST

export async function getWishlist(
  req,
  res,
  next
) {
  try {
    const wishlist =
      await Wishlist.findOrCreate(req.user._id);

    return res.status(200).json({
      success: true,

      wishlist: await formatWishlist(wishlist),
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// GET WISHLIST COUNT

export async function getWishlistCount(
  req,
  res,
  next
) {
  try {
    const wishlist = await Wishlist.findOne({
      customer: req.user._id,
    }).select("items.product");

    return res.status(200).json({
      success: true,

      count: wishlist?.items.length || 0,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// ADD PRODUCT TO WISHLIST

export async function addWishlistItem(
  req,
  res,
  next
) {
  try {
    const productId = String(
      new mongoose.Types.ObjectId(
        req.body.productId
      )
    );

    const wishlist = await mutateWishlist(
      req.user._id,

      async (wishlist) => {
        const exists = wishlist.items.some(
          (item) =>
            String(item.product) === productId
        );

        // IDEMPOTENT ADDITION

        if (exists) {
          return false;
        }

        if (
          wishlist.items.length >=
          MAX_WISHLIST_ITEMS
        ) {
          throw httpError(
            409,
            `Wishlist can contain at most ${MAX_WISHLIST_ITEMS} products.`
          );
        }

        const [product, activeCategoryIds] =
          await Promise.all([
            Product.findById(productId).select(
              "isActive category"
            ),

            getActiveCategoryIds(),
          ]);

        if (
          !product ||
          !product.isActive ||
          !activeCategoryIds.has(
            String(product.category)
          )
        ) {
          throw httpError(
            404,
            "Product is currently unavailable."
          );
        }

        // OUT-OF-STOCK PRODUCTS MAY BE SAVED

        wishlist.items.push({
          product: productId,

          addedAt: new Date(),
        });

        return true;
      }
    );

    return res.status(200).json({
      success: true,

      message: "Product saved to wishlist.",

      wishlist: await formatWishlist(wishlist),
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// REMOVE PRODUCT FROM WISHLIST

export async function removeWishlistItem(
  req,
  res,
  next
) {
  try {
    const productId = String(
      new mongoose.Types.ObjectId(
        req.params.productId
      )
    );

    const wishlist = await mutateWishlist(
      req.user._id,

      async (wishlist) => {
        const previousLength =
          wishlist.items.length;

        wishlist.items = wishlist.items.filter(
          (item) =>
            String(item.product) !== productId
        );

        return (
          previousLength !== wishlist.items.length
        );
      }
    );

    return res.status(200).json({
      success: true,

      message: "Product removed from wishlist.",

      wishlist: await formatWishlist(wishlist),
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

// CLEAR WISHLIST

export async function clearWishlist(
  req,
  res,
  next
) {
  try {
    const wishlist = await mutateWishlist(
      req.user._id,

      async (wishlist) => {
        if (wishlist.items.length === 0) {
          return false;
        }

        wishlist.items = [];

        return true;
      }
    );

    return res.status(200).json({
      success: true,

      message: "Wishlist cleared successfully.",

      wishlist: await formatWishlist(wishlist),
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}