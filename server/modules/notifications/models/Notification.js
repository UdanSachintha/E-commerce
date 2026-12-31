import mongoose from "mongoose";

export const NOTIFICATION_TYPES = Object.freeze({
  ORDER_PLACED: "order_placed",
  ORDER_CONFIRMED: "order_confirmed",
  ORDER_PROCESSING: "order_processing",
  ORDER_SHIPPED: "order_shipped",
  ORDER_DELIVERED: "order_delivered",
  ORDER_CANCELLED: "order_cancelled",
  ORDER_RETURNED: "order_returned",

  NEW_ORDER: "new_order",
  ORDER_CANCELLATION: "order_cancellation",

  PAYMENT_RECEIVED: "payment_received",

  REVIEW_SUBMITTED: "review_submitted",
  REVIEW_APPROVED: "review_approved",
  REVIEW_REJECTED: "review_rejected",
  NEW_REVIEW: "new_review",

  NEW_CUSTOMER: "new_customer",

  LOW_STOCK: "low_stock",
  OUT_OF_STOCK: "out_of_stock",

  SALES_REPORT: "sales_report",
});

export const NOTIFICATION_CATEGORIES = [
  "order",
  "payment",
  "review",
  "inventory",
  "customer",
  "report",
];

export const NOTIFICATION_PRIORITIES = [
  "low",
  "normal",
  "high",
];

export const NOTIFICATION_RECIPIENT_ROLES = [
  "customer",
  "admin",
];

export const NOTIFICATION_RETENTION_DAYS = 90;

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    recipientRole: {
      type: String,
      enum: NOTIFICATION_RECIPIENT_ROLES,
      required: true,
      immutable: true,
    },

    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPES),
      required: true,
      immutable: true,
    },

    category: {
      type: String,
      enum: NOTIFICATION_CATEGORIES,
      required: true,
      immutable: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000,
    },

    priority: {
      type: String,
      enum: NOTIFICATION_PRIORITIES,
      default: "normal",
    },

    reference: {
      model: {
        type: String,
        enum: [
          "Order",
          "Product",
          "Review",
          "User",
          "SalesReport",
        ],
        required: true,
      },

      id: {
        type: mongoose.Schema.Types.ObjectId,
        default: null,
      },
    },

    actionUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",

      validate: {
        validator(value) {
          return (
            value === "" ||
            /^\/(?!\/)[a-zA-Z0-9/_?=&.%~-]+$/.test(value)
          );
        },

        message:
          "Notification action URL must be an internal application path.",
      },
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
      default: null,
    },

    eventKey: {
      type: String,
      required: true,
      immutable: true,
      trim: true,
      minlength: 3,
      maxlength: 250,
      select: false,
    },

    expiresAt: {
      type: Date,
      required: true,

      default: () =>
        new Date(
          Date.now() +
            NOTIFICATION_RETENTION_DAYS *
              24 *
              60 *
              60 *
              1000
        ),
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,

    toJSON: {
      transform(_document, result) {
        delete result.__v;
        delete result.eventKey;
        delete result.deletedAt;

        return result;
      },
    },
  }
);

// Prevent duplicate notifications for the same
// recipient and business event.

notificationSchema.index(
  {
    recipient: 1,
    eventKey: 1,
  },
  {
    unique: true,
    name: "unique_recipient_notification_event",
  }
);

// Notification centre listing.

notificationSchema.index({
  recipient: 1,
  recipientRole: 1,
   deletedAt: 1,
    isRead: 1,
  createdAt: -1,
  _id: -1,
});

// Unread notification queries.

notificationSchema.index({
  recipient: 1,
  recipientRole: 1,
  isRead: 1,
  createdAt: -1,
});

// Category filtering.

notificationSchema.index({
  recipient: 1,
  recipientRole: 1,
  category: 1,
  createdAt: -1,
});

// Automatic notification retention.

notificationSchema.index(
  {
    expiresAt: 1,
  },
  {
    expireAfterSeconds: 0,
    name: "notification_expiration_ttl",
  }
);

// Maintain read-state consistency.

notificationSchema.pre("validate", function () {
  if (this.isRead && !this.readAt) {
    this.readAt = new Date();
  }

  if (!this.isRead) {
    this.readAt = null;
  }
});

notificationSchema.methods.markAsRead =
  function () {
    if (!this.isRead) {
      this.isRead = true;
      this.readAt = new Date();
    }

    return this;
  };

notificationSchema.methods.markAsUnread =
  function () {
    this.isRead = false;
    this.readAt = null;

    return this;
  };

const Notification =
  mongoose.models.Notification ||
  mongoose.model(
    "Notification",
    notificationSchema
  );

export default Notification;