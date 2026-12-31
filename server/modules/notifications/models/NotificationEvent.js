import mongoose from "mongoose";

export const NOTIFICATION_EVENT_TYPES = [
  "order.placed",
  "order.status-changed",
  "order.cancelled",
  "order.payment-received",
  "review.submitted",
  "review.moderated",
  "inventory.stock-changed",
  "customer.registered",
];

const notificationEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      maxlength: 250,
    },

    type: {
      type: String,
      enum: NOTIFICATION_EVENT_TYPES,
      required: true,
      immutable: true,
    },

    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "completed",
        "failed",
      ],
      default: "pending",
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    nextAttemptAt: {
      type: Date,
      default: Date.now,
    },

    lockedUntil: {
      type: Date,
      default: null,
    },

    lockToken: {
      type: String,
      default: null,
    },

    processedAt: {
      type: Date,
      default: null,
    },

    lastError: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "notification_events",
  }
);

notificationEventSchema.index({
  status: 1,
  nextAttemptAt: 1,
  createdAt: 1,
});

notificationEventSchema.index({
  status: 1,
  lockedUntil: 1,
});

notificationEventSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const NotificationEvent = mongoose.model(
  "NotificationEvent",
  notificationEventSchema
);

export default NotificationEvent;