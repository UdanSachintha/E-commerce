import express from "express";

import {
  getPublicCategories,
  getPublicCategoryBySlug,
} from "../controllers/categoryController.js";

import {
  validatePublicCategoryQuery,
  validateCategorySlug,
} from "../middleware/categoryValidation.js";

const router = express.Router();

// ==========================================
// PUBLIC CATEGORY ROUTES
// ==========================================

// GET /api/categories

router.get(
  "/",
  validatePublicCategoryQuery,
  getPublicCategories
);

// GET /api/categories/:slug

router.get(
  "/:slug",
  validateCategorySlug,
  getPublicCategoryBySlug
);

export default router;