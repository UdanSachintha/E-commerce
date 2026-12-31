import mongoose from "mongoose";

// ==========================================
// NOTIFICATION EVENT TYPES
// ==========================================

export const notificationEventTypes = [
  "newOrder",
  "orderCancellation",
  "lowStock",
  "outOfStock",
  "payment",
  "customerRegistration",
  "productReview",
  "salesReport",
];

// ==========================================
// REUSABLE CHANNEL SCHEMA
// ==========================================

const channelPreferenceSchema =
  new mongoose.Schema(
    {
      inApp: {
        type: Boolean,
        required: true,
      },

      email: {
        type: Boolean,
        required: true,
      },
    },
    {
      _id: false,
    }
  );

// ==========================================
// NOTIFICATION PREFERENCES SCHEMA
// ==========================================

const notificationPreferencesSchema =
  new mongoose.Schema(
    {
      // ADMINISTRATOR REFERENCE

      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
        immutable: true,
      },

      // MASTER NOTIFICATION CHANNELS

      inAppNotifications: {
        type: Boolean,
        required: true,
        default: true,
      },

      emailNotifications: {
        type: Boolean,
        required: true,
        default: true,
      },

      // EVENT-SPECIFIC PREFERENCES

      notificationPreferences: {
        newOrder: {
          type: channelPreferenceSchema,
          required: true,
          default: () => ({
            inApp: true,
            email: true,
          }),
        },

        orderCancellation: {
          type: channelPreferenceSchema,
          required: true,
          default: () => ({
            inApp: true,
            email: true,
          }),
        },

        lowStock: {
          type: channelPreferenceSchema,
          required: true,
          default: () => ({
            inApp: true,
            email: true,
          }),
        },

        outOfStock: {
          type: channelPreferenceSchema,
          required: true,
          default: () => ({
            inApp: true,
            email: true,
          }),
        },

        payment: {
          type: channelPreferenceSchema,
          required: true,
          default: () => ({
            inApp: true,
            email: true,
          }),
        },

        customerRegistration: {
          type: channelPreferenceSchema,
          required: true,
          default: () => ({
            inApp: true,
            email: false,
          }),
        },

        productReview: {
          type: channelPreferenceSchema,
          required: true,
          default: () => ({
            inApp: true,
            email: false,
          }),
        },

        salesReport: {
          type: channelPreferenceSchema,
          required: true,
          default: () => ({
            inApp: false,
            email: true,
          }),
        },
      },

      // REPORT FREQUENCY

      salesReportFrequency: {
        type: String,
        required: true,
        enum: [
          "daily",
          "weekly",
          "monthly",
        ],
        default: "weekly",
      },
    },
    {
      timestamps: true,
      optimisticConcurrency: true,
    }
  );

const NotificationPreferences =
  mongoose.model(
    "NotificationPreferences",
    notificationPreferencesSchema
  );

export default NotificationPreferences;