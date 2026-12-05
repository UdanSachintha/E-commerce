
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

const router = express.Router();

router.get(
  "/",
  validateProductQuery,
  getPublicProducts
);

router.get(
  "/featured",
  validateProductQuery,
  getFeaturedProducts
);

router.get(
  "/:slug",
  validateProductSlug,
  getPublicProduct
);

export default router;
