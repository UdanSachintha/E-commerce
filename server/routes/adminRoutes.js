import express from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";

import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../controllers/adminController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  validateRequest,
} from "../middleware/validateRequest.js";

const router = express.Router();

// ==========================================
// PASSWORD CHANGE RATE LIMITER
// ==========================================

const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,

  keyGenerator: (req) =>
    req.user._id.toString(),

  message: {
    success: false,
    message:
      "Too many password change attempts. Please try again in 15 minutes.",
  },
});

// ==========================================
// AUTHENTICATION AND AUTHORIZATION
// ==========================================

router.use(protect);
router.use(authorize("admin"));

// ==========================================
// GET ADMINISTRATOR PROFILE
// ==========================================

router.get("/profile", getAdminProfile);

// ==========================================
// UPDATE ADMINISTRATOR PROFILE
// ==========================================

router.patch(
  "/profile",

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
      .isLength({ min: 2, max: 100 })
      .withMessage(
        "Full name must contain 2–100 characters."
      ),
  ],

  validateRequest,
  updateAdminProfile
);

// ==========================================
// CHANGE ADMINISTRATOR PASSWORD
// ==========================================

router.patch(
  "/profile/password",

  passwordChangeLimiter,

  (req, res, next) => {
    const allowedFields = [
      "currentPassword",
      "newPassword",
      "confirmPassword",
    ];

    const invalidFields = Object.keys(
      req.body || {}
    ).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Unsupported password change fields.",
        fields: invalidFields,
      });
    }

    next();
  },

  [
    body("currentPassword")
      .isString()
      .withMessage("Current password must be a string.")
      .bail()
      .notEmpty()
      .withMessage("Current password is required.")
      .bail()
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error(
            "Current password must not exceed 72 bytes."
          );
        }

        return true;
      }),

    body("newPassword")
      .isString()
      .withMessage("New password must be a string.")
      .bail()
      .isLength({ min: 8 })
      .withMessage(
        "New password must contain at least 8 characters."
      )
      .matches(/[A-Z]/)
      .withMessage(
        "New password must contain an uppercase letter."
      )
      .matches(/[a-z]/)
      .withMessage(
        "New password must contain a lowercase letter."
      )
      .matches(/[0-9]/)
      .withMessage(
        "New password must contain a number."
      )
      .matches(/[^A-Za-z0-9\s]/)
      .withMessage(
        "New password must contain a special character."
      )
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error(
            "New password must not exceed 72 bytes."
          );
        }

        return true;
      }),

    body("confirmPassword")
      .isString()
      .withMessage(
        "Password confirmation must be a string."
      )
      .bail()
      .notEmpty()
      .withMessage("Password confirmation is required.")
      .bail()
      .custom((value, { req }) => {
        if (value !== req.body.newPassword) {
          throw new Error("Passwords do not match.");
        }

        return true;
      }),
  ],

  validateRequest,
  changeAdminPassword
);

export default router;