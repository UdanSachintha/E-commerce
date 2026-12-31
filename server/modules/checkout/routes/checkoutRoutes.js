import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  validateCheckoutPreview,
  validateCheckoutVerification,
} from "../middleware/checkoutValidation.js";

import {
  getPaymentMethods,
  createCheckoutPreview,
  verifyCheckout,
} from "../controllers/checkoutController.js";

import {
  placeOrder,
} from "../../orders/controllers/orderPlacementController.js";

const router = express.Router();

// AUTHENTICATION

router.use(protect);

router.use(
  authorize("customer")
);

// DISABLE CACHING

router.use((req, res, next) => {
  res.set(
    "Cache-Control",
    "no-store"
  );

  next();
});

// PAYMENT METHODS

router.get(
  "/payment-methods",

  getPaymentMethods
);

// CHECKOUT PREVIEW

router.post(
  "/preview",

  validateCheckoutPreview,

  createCheckoutPreview
);

// VERIFY CHECKOUT

router.post(
  "/verify",

  validateCheckoutVerification,

  verifyCheckout
);

// PLACE ORDER

router.post(
  "/place-order",

  validateCheckoutVerification,

  placeOrder
);

export default router;