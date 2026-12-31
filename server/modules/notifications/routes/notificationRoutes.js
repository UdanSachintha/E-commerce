import express from "express";

import {
  protect,
  authorize,
} from "../../auth/middleware/authMiddleware.js";

import {
  validateNotificationQuery,
  validateNotificationId,
  validateEmptyNotificationBody,
} from "../middleware/notificationValidation.js";

import {
  listNotifications,
  getNotificationUnreadCount,
  getNotificationDetails,
  readNotification,
  unreadNotification,
  readAllNotifications,
  removeNotification,
} from "../controllers/notificationController.js";

const router = express.Router();

// Prevent private notification responses
// from being stored in shared caches.

router.use((req, res, next) => {
  res.set(
    "Cache-Control",
    "private, no-store"
  );

  res.vary("Cookie");

  next();
});

// All notification routes require
// an authenticated customer or admin.

router.use(protect);

router.use(
  authorize("customer", "admin")
);

// Notification listing.

router.get(
  "/",
  validateNotificationQuery,
  listNotifications
);

// Static routes before dynamic routes.

router.get(
  "/unread-count",
  getNotificationUnreadCount
);

router.patch(
  "/read-all",
  validateEmptyNotificationBody,
  readAllNotifications
);

// Notification details.

router.get(
  "/:id",
  validateNotificationId,
  getNotificationDetails
);

// Mark as read.

router.patch(
  "/:id/read",
  validateNotificationId,
  validateEmptyNotificationBody,
  readNotification
);

// Mark as unread.

router.patch(
  "/:id/unread",
  validateNotificationId,
  validateEmptyNotificationBody,
  unreadNotification
);

// Delete notification.

router.delete(
  "/:id",
  validateNotificationId,
  validateEmptyNotificationBody,
  removeNotification
);

export default router;