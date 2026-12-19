import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  validateCheckoutPreview,
  validateCheckoutVerification,
} from "../middleware/checkoutValidation.js";

import {
  getPaymentMethods,
  createCheckoutPreview,
  verifyCheckout,
} from "../controllers/checkoutController.js";

const router = express.Router();

// AUTHENTICATED CUSTOMERS ONLY

router.use(protect);

router.use(
  authorize("customer")
);

// PREVENT CHECKOUT RESPONSE CACHING

router.use((req, res, next) => {
  res.set(
    "Cache-Control",
    "no-store"
  );

  next();
});

// GET PAYMENT METHODS

router.get(
  "/payment-methods",
  getPaymentMethods
);

// CREATE CHECKOUT PREVIEW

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

export default router;