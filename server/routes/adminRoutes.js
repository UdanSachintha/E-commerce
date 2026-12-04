import express from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";

import {
  getAdminProfile,
  updateAdminProfile,
} from "../controllers/adminController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import { validateRequest } from
  "../middleware/validateRequest.js";

console.log("Admin routes loaded");

const router = express.Router();

// ==========================================
// PROTECT ALL ADMINISTRATOR ROUTES
// ==========================================

router.use(protect);
router.use(authorize("admin"));

// ==========================================
// GET ADMINISTRATOR PROFILE
// ==========================================

router.get(
  "/profile",
  getAdminProfile
);

// ==========================================
// UPDATE ADMINISTRATOR PROFILE
// ==========================================

router.patch(
  "/profile",

  // Reject unsupported fields
  (req, res, next) => {
    const allowedFields = ["fullName"];

    const invalidFields = Object.keys(
      req.body || {}
    ).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Unsupported profile fields.",
        fields: invalidFields,
      });
    }

    next();
  },

  [
    body("fullName")
      .isString()
      .withMessage("Full name must be a string.")
      .bail()
      .trim()
      .isLength({
        min: 2,
        max: 100,
      })
      .withMessage(
        "Full name must contain 2–100 characters."
      ),
  ],

  validateRequest,
  updateAdminProfile
);

export default router;