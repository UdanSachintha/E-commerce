import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  getCustomerOrders,
  getCustomerOrderSummary,
  getCustomerOrderById,
  getCustomerOrderReviewEligibility,
} from "../controllers/customerOrderController.js";

import {
  validateCustomerOrderQuery,
  validateCustomerOrderId,
} from "../middleware/customerOrderValidation.js";

const router = express.Router();

// All customer order routes are protected.

router.use(protect);

router.use(authorize("customer"));

// GET /api/orders/summary

router.get(
  "/summary",
  getCustomerOrderSummary
);

// GET /api/orders

router.get(
  "/",
  validateCustomerOrderQuery,
  getCustomerOrders
);

router.get(
  "/:id/review-eligibility",

  validateCustomerOrderId,

  getCustomerOrderReviewEligibility
);

// GET /api/orders/:id

router.get(
  "/:id",
  validateCustomerOrderId,
  getCustomerOrderById
);

export default router;