import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  getCart,
  getCartCount,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../controllers/cartController.js";

import {
  validateAddCartItem,
  validateCartProductId,
  validateUpdateCartItem,
} from "../middleware/cartValidation.js";

const router = express.Router();

// PROTECT ALL SHOPPING CART ROUTES

router.use(protect);

router.use(authorize("customer"));

// GET CUSTOMER CART

router.get(
  "/",
  getCart
);

// GET CART ITEM COUNT

router.get(
  "/count",
  getCartCount
);

// ADD PRODUCT

router.post(
  "/items",
  validateAddCartItem,
  addCartItem
);

// UPDATE PRODUCT QUANTITY

router.patch(
  "/items/:productId",
  validateUpdateCartItem,
  updateCartItem
);

// REMOVE PRODUCT

router.delete(
  "/items/:productId",
  validateCartProductId,
  removeCartItem
);

// CLEAR CART

router.delete(
  "/",
  clearCart
);

export default router;