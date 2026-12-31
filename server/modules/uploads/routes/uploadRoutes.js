
import express from "express";

import {
  checkProductImageCapacity,
  getProductImages,
  uploadProductImagesController,
  setPrimaryImage,
  updateProductImage,
  reorderProductImages,
  deleteProductImage,
} from "../controllers/uploadController.js";

import {
  uploadProductImages,
  processProductImages,
  handleUploadError,
} from "../middleware/uploadMiddleware.js";

import {
  validateProductImageRequest,
  validateImageRequest,
  validateImageUpdate,
  validateImageReorder,
} from "../middleware/imageValidation.js";


const router = express.Router({
  mergeParams: true,
});


// GET PRODUCT GALLERY
router.get(
  "/",

  validateProductImageRequest,

  getProductImages
);


// UPLOAD PRODUCT IMAGES
router.post(
  "/",

  validateProductImageRequest,

  checkProductImageCapacity,

  uploadProductImages,

  processProductImages,

  uploadProductImagesController,

  handleUploadError
);


// REORDER GALLERY
router.patch(
  "/reorder",

  validateImageReorder,

  reorderProductImages
);


// SET PRIMARY IMAGE
router.patch(
  "/:imageId/primary",

  validateImageRequest,

  setPrimaryImage
);


// UPDATE IMAGE ALT TEXT
router.patch(
  "/:imageId",

  validateImageUpdate,

  updateProductImage
);


// DELETE PRODUCT IMAGE
router.delete(
  "/:imageId",

  validateImageRequest,

  deleteProductImage
);


export default router;
