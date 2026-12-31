import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  getAddressLocations,
  getAddresses,
  getDefaultAddress,
  getAddressById,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress,
} from "../controllers/addressController.js";

import {
  validateAddressId,
  validateCreateAddress,
  validateUpdateAddress,
} from "../middleware/addressValidation.js";

const router = express.Router();

// AUTHENTICATION AND AUTHORIZATION

router.use(protect);

router.use(authorize("customer"));

// LOCATION OPTIONS

router.get(
  "/locations",
  getAddressLocations
);

// DEFAULT ADDRESS

router.get(
  "/default",
  getDefaultAddress
);

// GET ALL ADDRESSES

router.get(
  "/",
  getAddresses
);

// CREATE ADDRESS

router.post(
  "/",
  validateCreateAddress,
  createAddress
);

// GET SINGLE ADDRESS

router.get(
  "/:id",
  validateAddressId,
  getAddressById
);

// SET DEFAULT ADDRESS

router.patch(
  "/:id/default",
  validateAddressId,
  setDefaultAddress
);

// UPDATE ADDRESS

router.patch(
  "/:id",
  validateAddressId,
  validateUpdateAddress,
  updateAddress
);

// DELETE ADDRESS

router.delete(
  "/:id",
  validateAddressId,
  deleteAddress
);

export default router;