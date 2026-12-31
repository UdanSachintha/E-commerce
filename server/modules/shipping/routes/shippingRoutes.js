import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  validateShippingQuote,
} from "../middleware/shippingValidation.js";

import {
  getShippingQuote,
} from "../controllers/shippingController.js";

const router = express.Router();

// CUSTOMER AUTHENTICATION

router.use(protect);

router.use(authorize("customer"));

// SHIPPING QUOTE

router.post(
  "/quote",
  validateShippingQuote,
  getShippingQuote
);

export default router;