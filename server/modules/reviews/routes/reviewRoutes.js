import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  checkReviewEligibility,
  getCustomerReviews,
  getCustomerReviewById,
  createReview,
  updateReview,
  deleteReview,
} from "../controllers/reviewController.js";

import {
  validateReviewProductId,
  validateReviewId,
  validateCreateReview,
  validateUpdateReview,
  validateEligibilityQuery,
  validateCustomerReviewQuery,
} from "../middleware/reviewValidation.js";

const router = express.Router();

// Prevent caching of private review responses,
// including authentication errors.

router.use((req, res, next) => {
  res.set(
    "Cache-Control",
    "private, no-store"
  );

  res.vary("Cookie");

  next();
});

// All customer review endpoints are protected.

router.use(protect);

router.use(authorize("customer"));

// --------------------------------------------------
// REVIEW ELIGIBILITY
// --------------------------------------------------

router.get(
  "/eligibility/:productId",

  validateReviewProductId,

  validateEligibilityQuery,

  checkReviewEligibility
);

// --------------------------------------------------
// CUSTOMER REVIEW HISTORY
// --------------------------------------------------

router.get(
  "/me",

  validateCustomerReviewQuery,

  getCustomerReviews
);

// --------------------------------------------------
// CREATE REVIEW
// --------------------------------------------------

router.post(
  "/",

  validateCreateReview,

  createReview
);

// --------------------------------------------------
// REVIEW DETAILS
// --------------------------------------------------

router.get(
  "/:id",

  validateReviewId,

  getCustomerReviewById
);

// --------------------------------------------------
// UPDATE REVIEW
// --------------------------------------------------

router.patch(
  "/:id",

  validateReviewId,

  validateUpdateReview,

  updateReview
);

// --------------------------------------------------
// DELETE REVIEW
// --------------------------------------------------

router.delete(
  "/:id",

  validateReviewId,

  deleteReview
);

export default router;