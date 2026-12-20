import express from "express";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  getCustomerOrderById,
} from "../controllers/customerOrderController.js";

import {
  validateCustomerOrderId,
} from "../middleware/customerOrderValidation.js";

const router = express.Router();

// DISABLE CACHING OF PRIVATE ORDER INFORMATION

router.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");

  next();
});

// CUSTOMER AUTHENTICATION

router.use(protect);

// CUSTOMER AUTHORIZATION

router.use(authorize("customer"));

// GET CUSTOMER ORDER DETAILS

router.get(
  "/:id",
  validateCustomerOrderId,
  getCustomerOrderById
);

export default router;