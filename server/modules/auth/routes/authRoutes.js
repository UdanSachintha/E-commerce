
import express from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../controllers/authController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  validateRequest,
} from "../../../shared/middleware/validateRequest.js";

const router = express.Router();

// Limit repeated login and registration requests
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again later.",
  },
});


// Registration route
router.post(
  "/register",
  authLimiter,
  [
    body("fullName")
      .isString()
      .bail()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Full name must contain 2–100 characters."),

    body("email")
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address.")
      .bail()
      .toLowerCase(),

    body("password")
      .isString()
      .bail()
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters.")
      .matches(/\d/)
      .withMessage("Password must contain a number.")
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error("Password is too long.");
        }
        return true;
      }),
  ],
  validateRequest,
  registerUser
);


// Login route
router.post(
  "/login",
  authLimiter,
  [
    body("email")
      .isString()
      .bail()
      .trim()
      .isEmail()
      .withMessage("Enter a valid email address.")
      .bail()
      .toLowerCase(),

    body("password")
      .isString()
      .bail()
      .notEmpty()
      .withMessage("Password is required.")
      .custom((value) => {
        if (Buffer.byteLength(value, "utf8") > 72) {
          throw new Error("Invalid password length.");
        }
        return true;
      }),

    body("rememberMe")
      .optional()
      .isBoolean({ strict: true })
      .withMessage("Remember me must be a boolean."),
  ],
  validateRequest,
  loginUser
);


// Logout route
router.post("/logout", logoutUser);


// Current user route
router.get("/me", protect, getCurrentUser);


// Temporary admin authorization test
router.get(
  "/admin-test",
  protect,
  authorize("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to the admin panel.",
    });
  }
);

export default router;
