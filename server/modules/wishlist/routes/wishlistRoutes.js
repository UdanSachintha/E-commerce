import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  getWishlist,
  getWishlistCount,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist,
} from "../controllers/wishlistController.js";

import {
  validateAddWishlistItem,
  validateWishlistProductId,
} from "../middleware/wishlistValidation.js";

const router = express.Router();

// PROTECTED CUSTOMER ROUTES

router.use(protect);

router.use(authorize("customer"));

// GET WISHLIST

router.get(
  "/",
  getWishlist
);

// GET WISHLIST COUNT

router.get(
  "/count",
  getWishlistCount
);

// ADD PRODUCT

router.post(
  "/items",
  validateAddWishlistItem,
  addWishlistItem
);

// REMOVE PRODUCT

router.delete(
  "/items/:productId",
  validateWishlistProductId,
  removeWishlistItem
);

// CLEAR WISHLIST

router.delete(
  "/",
  clearWishlist
);

export default router;