import express from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";

import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from "../controllers/adminController.js";

import {
  getStoreSettings,
  updateStoreSettings,
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../../settings/controllers/settingsController.js";

import {
  createCategory,
  getAdminCategories,
  getAdminCategoryById,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from "../../catalog/controllers/categoryController.js";

import {
  validateCreateCategory,
  validateUpdateCategory,
  validateCategoryStatus,
  validateCategoryId,
  validateAdminCategoryQuery,
} from "../../catalog/middleware/categoryValidation.js";


import {
  getProductStats,
  getAdminProducts,
  getAdminProduct,
  createProduct,
  updateProduct,
  updateProductStatus,
  updateFeaturedStatus,
  updateProductStock,
  deleteProduct,
} from "../../catalog/controllers/productController.js";

import {
  validateProductId,
  validateProductQuery,
  validateCreateProduct,
  validateUpdateProduct,
  validateProductStatus,
  validateFeaturedStatus,
  validateStockUpdate,
} from "../../catalog/middleware/productValidation.js";


import {
  notificationEventTypes,
} from "../../notifications/models/NotificationPreferences.js";

import uploadRoutes from "../../uploads/routes/uploadRoutes.js";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  validateRequest,
} from "../../../shared/middleware/validateRequest.js";

import {
  validateUnmanagedImages,
} from "../../catalog/middleware/productValidation.js";

import managementRoutes from "./managementRoutes.js";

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

// Product Image Management
router.use(
  "/products/:id/images",
  uploadRoutes
);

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

// ==========================================
// GET STORE SETTINGS
// ==========================================

router.get(
  "/settings",
  getStoreSettings
);

// ==========================================
// VALIDATE ALLOWED SETTINGS FIELDS
// ==========================================

const validateSettingsFields = (
  req,
  res,
  next
) => {
  const allowedFields = [
    "storeName",
    "storeDescription",
    "website",

    "businessEmail",
    "businessPhone",
    "businessAddress",
    "city",
    "country",

    "currency",
    "timezone",
    "language",

    "deliveryEnabled",
    "deliveryCharge",
    "freeDeliveryEnabled",
    "freeDeliveryThreshold",
    "estimatedDeliveryDays",

    "storeActive",
    "maintenanceMode",
    "maintenanceMessage",
  ];

  if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body)
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Settings must be provided as a JSON object.",
    });
  }

  const fields = Object.keys(req.body);

  if (fields.length === 0) {
    return res.status(400).json({
      success: false,
      message:
        "At least one settings field is required.",
    });
  }

  const invalidFields = fields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Unsupported settings fields.",
      fields: invalidFields,
    });
  }

  next();
};

// ==========================================
// UPDATE STORE SETTINGS
// ==========================================

router.patch(
  "/settings",

  validateSettingsFields,

  [
    // ======================================
    // GENERAL SETTINGS VALIDATION
    // ======================================

    body("storeName")
      .optional()
      .isString()
      .withMessage("Store name must be a string.")
      .bail()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage(
        "Store name must contain 2–100 characters."
      ),

    body("storeDescription")
      .optional()
      .isString()
      .withMessage(
        "Store description must be a string."
      )
      .bail()
      .trim()
      .isLength({ max: 500 })
      .withMessage(
        "Store description cannot exceed 500 characters."
      ),

    body("website")
      .optional()
      .isString()
      .withMessage("Website must be a string.")
      .bail()
      .trim()
      .isLength({ max: 2048 })
      .withMessage("Website URL is too long.")
      .bail()
      .custom((value) => {
        if (value === "") {
          return true;
        }

        try {
          const url = new URL(value);

          if (
            !["http:", "https:"].includes(
              url.protocol
            )
          ) {
            throw new Error();
          }

          return true;
        } catch {
          throw new Error(
            "Enter a valid HTTP or HTTPS website URL."
          );
        }
      }),

    // ======================================
    // CONTACT SETTINGS VALIDATION
    // ======================================

    body("businessEmail")
      .optional()
      .isString()
      .withMessage(
        "Business email must be a string."
      )
      .bail()
      .trim()
      .isLength({ max: 254 })
      .withMessage("Business email is too long.")
      .bail()
      .if((value) => value !== "")
      .isEmail()
      .withMessage(
        "Enter a valid business email address."
      ),

    body("businessPhone")
      .optional()
      .isString()
      .withMessage(
        "Business phone must be a string."
      )
      .bail()
      .trim()
      .isLength({ max: 30 })
      .withMessage("Business phone is too long.")
      .bail()
      .custom((value) => {
        if (value === "") {
          return true;
        }

        const normalizedPhone = value.replace(
          /[\s()-]/g,
          ""
        );

        if (
          !/^\+?[0-9]{7,15}$/.test(
            normalizedPhone
          )
        ) {
          throw new Error(
            "Enter a valid business phone number."
          );
        }

        return true;
      }),

    body("businessAddress")
      .optional()
      .isString()
      .withMessage(
        "Business address must be a string."
      )
      .bail()
      .trim()
      .isLength({ max: 500 })
      .withMessage(
        "Business address cannot exceed 500 characters."
      ),

    body("city")
      .optional()
      .isString()
      .withMessage("City must be a string.")
      .bail()
      .trim()
      .isLength({ max: 100 })
      .withMessage(
        "City cannot exceed 100 characters."
      ),

    body("country")
      .optional()
      .custom((value) => {
        if (value !== "Sri Lanka") {
          throw new Error(
            "Only Sri Lanka is currently supported."
          );
        }

        return true;
      }),

    // ======================================
    // REGIONAL SETTINGS VALIDATION
    // ======================================

    body("currency")
      .optional()
      .isString()
      .bail()
      .isIn(["LKR", "USD", "GBP", "EUR"])
      .withMessage("Invalid currency."),

    body("timezone")
      .optional()
      .isString()
      .bail()
      .isIn([
        "Asia/Colombo",
        "Asia/Kolkata",
        "UTC",
        "Europe/London",
      ])
      .withMessage("Invalid timezone."),

    body("language")
      .optional()
      .isString()
      .bail()
      .isIn(["en", "si", "ta"])
      .withMessage("Invalid language."),

    // ======================================
    // DELIVERY SETTINGS VALIDATION
    // ======================================

    body("deliveryEnabled")
      .optional()
      .custom((value) => {
        if (typeof value !== "boolean") {
          throw new Error(
            "Delivery enabled must be a boolean."
          );
        }

        return true;
      }),

    body("deliveryCharge")
      .optional()
      .custom((value) => {
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0
        ) {
          throw new Error(
            "Delivery charge must be a non-negative number."
          );
        }

        return true;
      }),

    body("freeDeliveryEnabled")
      .optional()
      .custom((value) => {
        if (typeof value !== "boolean") {
          throw new Error(
            "Free delivery enabled must be a boolean."
          );
        }

        return true;
      }),

    body("freeDeliveryThreshold")
      .optional()
      .custom((value) => {
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0
        ) {
          throw new Error(
            "Free delivery threshold must be a non-negative number."
          );
        }

        return true;
      }),

    body("estimatedDeliveryDays")
      .optional()
      .custom((value) => {
        if (
          !Number.isInteger(value) ||
          value < 1 ||
          value > 365
        ) {
          throw new Error(
            "Estimated delivery days must be a whole number between 1 and 365."
          );
        }

        return true;
      }),

    // ======================================
    // OPERATIONAL SETTINGS VALIDATION
    // ======================================

    body("storeActive")
      .optional()
      .custom((value) => {
        if (typeof value !== "boolean") {
          throw new Error(
            "Store active must be a boolean."
          );
        }

        return true;
      }),

    body("maintenanceMode")
      .optional()
      .custom((value) => {
        if (typeof value !== "boolean") {
          throw new Error(
            "Maintenance mode must be a boolean."
          );
        }

        return true;
      }),

    body("maintenanceMessage")
      .optional()
      .isString()
      .withMessage(
        "Maintenance message must be a string."
      )
      .bail()
      .trim()
      .isLength({ max: 500 })
      .withMessage(
        "Maintenance message cannot exceed 500 characters."
      ),
  ],

  validateRequest,

  updateStoreSettings
);

// ==========================================
// GET NOTIFICATION PREFERENCES
// ==========================================

router.get(
  "/notifications/preferences",
  getNotificationPreferences
);

// ==========================================
// VALIDATE NOTIFICATION PREFERENCE FIELDS
// ==========================================

const validateNotificationPreferenceFields = (
  req,
  res,
  next
) => {
  const allowedFields = [
    "inAppNotifications",
    "emailNotifications",
    "notificationPreferences",
    "salesReportFrequency",
  ];

  const isObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

  // VALIDATE REQUEST BODY

  if (!isObject(req.body)) {
    return res.status(400).json({
      success: false,
      message:
        "Notification preferences must be a JSON object.",
    });
  }

  const fields = Object.keys(req.body);

  if (fields.length === 0) {
    return res.status(400).json({
      success: false,
      message:
        "At least one notification preference is required.",
    });
  }

  // REJECT UNSUPPORTED TOP-LEVEL FIELDS

  const invalidFields = fields.filter(
    (field) =>
      !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    return res.status(400).json({
      success: false,
      message:
        "Unsupported notification preference fields.",
      fields: invalidFields,
    });
  }

  // VALIDATE NESTED NOTIFICATION PREFERENCES

  if (
    req.body.notificationPreferences !==
    undefined
  ) {
    const preferences =
      req.body.notificationPreferences;

    if (!isObject(preferences)) {
      return res.status(400).json({
        success: false,
        message:
          "Notification preferences must be an object.",
      });
    }

    const events = Object.keys(preferences);

    if (events.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "At least one notification event is required.",
      });
    }

    // VALIDATE EVENT TYPES

    for (const event of events) {
      if (
        !notificationEventTypes.includes(event)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Unsupported notification event.",
          field: event,
        });
      }

      const channels = preferences[event];

      if (!isObject(channels)) {
        return res.status(400).json({
          success: false,
          message:
            "Notification channels must be an object.",
          field: event,
        });
      }

      const channelNames =
        Object.keys(channels);

      if (channelNames.length === 0) {
        return res.status(400).json({
          success: false,
          message:
            "At least one notification channel is required.",
          field: event,
        });
      }

      // VALIDATE CHANNELS AND VALUES

      for (const channel of channelNames) {
        if (
          !["inApp", "email"].includes(channel)
        ) {
          return res.status(400).json({
            success: false,
            message:
              "Unsupported notification channel.",
            field:
              `notificationPreferences.${event}.${channel}`,
          });
        }

        if (
          typeof channels[channel] !== "boolean"
        ) {
          return res.status(400).json({
            success: false,
            message:
              "Notification channel must be a boolean.",
            field:
              `notificationPreferences.${event}.${channel}`,
          });
        }
      }
    }
  }

  next();
};

// ==========================================
// UPDATE NOTIFICATION PREFERENCES
// ==========================================

router.patch(
  "/notifications/preferences",

  validateNotificationPreferenceFields,

  [
    // VALIDATE MASTER IN-APP CHANNEL

    body("inAppNotifications")
      .optional()
      .custom((value) => {
        if (typeof value !== "boolean") {
          throw new Error(
            "In-app notifications must be a boolean."
          );
        }

        return true;
      }),

    // VALIDATE MASTER EMAIL CHANNEL

    body("emailNotifications")
      .optional()
      .custom((value) => {
        if (typeof value !== "boolean") {
          throw new Error(
            "Email notifications must be a boolean."
          );
        }

        return true;
      }),

    // VALIDATE SALES REPORT FREQUENCY

    body("salesReportFrequency")
      .optional()
      .isString()
      .withMessage(
        "Sales report frequency must be a string."
      )
      .bail()
      .isIn([
        "daily",
        "weekly",
        "monthly",
      ])
      .withMessage(
        "Sales report frequency must be daily, weekly or monthly."
      ),
  ],

  validateRequest,

  updateNotificationPreferences
);

// ==========================================
// CATEGORY MANAGEMENT ROUTES
// ==========================================

// Get all categories

router.get(
  "/categories",
  validateAdminCategoryQuery,
  getAdminCategories
);

// Get category by ID

router.get(
  "/categories/:id",
  validateCategoryId,
  getAdminCategoryById
);

// Create category

router.post(
  "/categories",
  validateCreateCategory,
  createCategory
);

// Update category status

router.patch(
  "/categories/:id/status",
  validateCategoryStatus,
  updateCategoryStatus
);

// Update category details

router.patch(
  "/categories/:id",
  validateUpdateCategory,
  updateCategory
);

// Delete category

router.delete(
  "/categories/:id",
  validateCategoryId,
  deleteCategory
);



// ==========================================
// PRODUCT MANAGEMENT ROUTES
// ==========================================

router.get(
  "/products/stats",
  getProductStats
);

router.get(
  "/products",
  validateProductQuery,
  getAdminProducts
);

router.get(
  "/products/:id",
  validateProductId,
  getAdminProduct
);

router.post(
  "/products",
  validateCreateProduct,
  createProduct
);

router.patch(
  "/products/:id",
  validateProductId,
  validateUpdateProduct,
  updateProduct
);

router.patch(
  "/products/:id/status",
  validateProductId,
  validateProductStatus,
  updateProductStatus
);

router.patch(
  "/products/:id/featured",
  validateProductId,
  validateFeaturedStatus,
  updateFeaturedStatus
);

router.patch(
  "/products/:id/stock",
  validateProductId,
  validateStockUpdate,
  updateProductStock
);

router.delete(
  "/products/:id",
  validateProductId,
  deleteProduct
);

router.use("/", managementRoutes);

export default router;