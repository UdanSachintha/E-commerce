
import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  asyncHandler,
} from "../utils/managementUtils.js";

import {
  getInventory,
  getInventoryStats,
  adjustStock,
  getStockMovements,
} from "../../inventory/controllers/inventoryController.js";

import {
  getOrders,
  getOrderStats,
  getOrderById,
  recordCashPayment,
} from "../../orders/controllers/orderController.js";

import {
  getCustomers,
  getCustomerStats,
  getCustomerById,
  updateCustomerStatus,
} from "../../account/controllers/customerController.js";

import {
  getReviews,
  getReviewStats,
  updateReviewStatus,
  deleteReview,
  getAdminReviews,
  getAdminReviewById,
  getReviewModerationStats,
  updateAdminReviewStatus,
  bulkUpdateAdminReviews,
} from "../../reviews/controllers/reviewController.js";

import {
  validateAdminReviewId,
  validateAdminReviewQuery,
  validateReviewModeration,
  validateBulkReviewModeration,
} from "../../reviews/middleware/reviewValidation.js";

import {
  getDashboard,
  getSalesAnalytics,
} from "../../analytics/controllers/analyticsController.js";

import {
  validateOrderStatusUpdate,
  updateOrderStatus,
} from "../../orders/controllers/orderLifecycleController.js";

const router = express.Router();

router.use(protect);
router.use(authorize("admin"));

router.get(
  "/dashboard",
  asyncHandler(getDashboard)
);

router.get(
  "/analytics",
  asyncHandler(getSalesAnalytics)
);

// INVENTORY

router.get(
  "/inventory/stats",
  asyncHandler(getInventoryStats)
);

router.get(
  "/inventory/movements",
  asyncHandler(getStockMovements)
);

router.get(
  "/inventory",
  asyncHandler(getInventory)
);

router.patch(
  "/inventory/:id/adjust",
  asyncHandler(adjustStock)
);

// ORDERS

router.get(
  "/orders/stats",
  asyncHandler(getOrderStats)
);

router.get(
  "/orders",
  asyncHandler(getOrders)
);

router.get(
  "/orders/:id",
  asyncHandler(getOrderById)
);

router.patch(
  "/orders/:id/cash-payment",
  asyncHandler(recordCashPayment)
);

router.patch(
  "/orders/:id/status",

  validateOrderStatusUpdate,

  updateOrderStatus
);

router.get(
  "/reviews/stats",
  validateAdminReviewQuery,
  getReviewModerationStats
);

router.get(
  "/reviews",
  validateAdminReviewQuery,
  getAdminReviews
);

router.patch(
  "/reviews/bulk-status",
  validateBulkReviewModeration,
  bulkUpdateAdminReviews
);

router.get(
  "/reviews/:id",
  validateAdminReviewId,
  getAdminReviewById
);

router.patch(
  "/reviews/:id/status",
  validateAdminReviewId,
  validateReviewModeration,
  updateAdminReviewStatus
);

// CUSTOMERS

router.get(
  "/customers/stats",
  asyncHandler(getCustomerStats)
);

router.get(
  "/customers",
  asyncHandler(getCustomers)
);

router.get(
  "/customers/:id",
  asyncHandler(getCustomerById)
);

router.patch(
  "/customers/:id/status",
  asyncHandler(updateCustomerStatus)
);

// REVIEWS

router.get(
  "/reviews/stats",
  asyncHandler(getReviewStats)
);

router.get(
  "/reviews",
  asyncHandler(getReviews)
);

router.patch(
  "/reviews/:id/status",
  asyncHandler(updateReviewStatus)
);

router.delete(
  "/reviews/:id",
  asyncHandler(deleteReview)
);

export default router;
