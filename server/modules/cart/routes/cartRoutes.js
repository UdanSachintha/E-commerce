import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  getCart,
  getCartCount,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
  validateCartCheckout,
  verifyCartCheckout,
} from "../controllers/cartController.js";

import {
  validateAddCartItem,
  validateCartProductId,
  validateUpdateCartItem,
  validateCheckoutRequest,
  validateCheckoutTokenRequest,
} from "../middleware/cartValidation.js";

const router = express.Router();

// AUTHENTICATION AND AUTHORIZATION

router.use(protect);

router.use(authorize("customer"));

// GET CART

router.get("/", getCart);

// GET CART COUNT

router.get("/count", getCartCount);

// CHECKOUT VALIDATION

router.post(
  "/validate",
  validateCheckoutRequest,
  validateCartCheckout
);

// VERIFY CHECKOUT QUOTATION

router.post(
  "/verify-checkout",
  validateCheckoutTokenRequest,
  verifyCartCheckout
);

// ADD PRODUCT

router.post(
  "/items",
  validateAddCartItem,
  addCartItem
);

// UPDATE QUANTITY

router.patch(
  "/items/:productId",
  validateCartProductId,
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

router.delete("/", clearCart);

export default router;