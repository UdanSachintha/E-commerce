import express from "express";

import {
  getPublicProducts,
  getFeaturedProducts,
  getPublicProduct,
} from "../controllers/productController.js";

import {
  validateProductQuery,
  validateProductSlug,
} from "../middleware/productValidation.js";

import {
  getPublicProductReviews,
  getPublicReviewSummary,
} from "../../reviews/controllers/reviewController.js";

import {
  validateReviewProductId,
  validatePublicReviewQuery,
} from "../../reviews/middleware/reviewValidation.js";

const router = express.Router();

// Product catalogue

router.get(
  "/",

  validateProductQuery,

  getPublicProducts
);

// Featured products

router.get(
  "/featured",

  getFeaturedProducts
);

// Product rating summary

router.get(
  "/:productId/reviews/summary",

  validateReviewProductId,

  getPublicReviewSummary
);

// Public product reviews

router.get(
  "/:productId/reviews",

  validateReviewProductId,

  validatePublicReviewQuery,

  getPublicProductReviews
);

// Product details by slug

router.get(
  "/:slug",

  validateProductSlug,

  getPublicProduct
);

export default router;