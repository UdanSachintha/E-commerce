import mongoose from "mongoose";

const storeSettingsSchema = new mongoose.Schema(
  {
    // ==========================================
    // SINGLE STORE IDENTIFICATION
    // ==========================================

    key: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      enum: ["global"],
      default: "global",
    },

    // ==========================================
    // GENERAL SETTINGS
    // ==========================================

    storeName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
      default: "VELORA Furniture & Living",
    },

    storeDescription: {
      type: String,
      trim: true,
      maxlength: 500,
      default:
        "Modern furniture for beautiful living spaces.",
    },

    website: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
    },

    // ==========================================
    // CONTACT SETTINGS
    // ==========================================

    businessEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: "",
    },

    businessPhone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: "",
    },

    businessAddress: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    city: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    country: {
      type: String,
      enum: ["Sri Lanka"],
      default: "Sri Lanka",
    },

    // ==========================================
    // REGIONAL SETTINGS
    // ==========================================

    currency: {
      type: String,
      enum: ["LKR", "USD", "GBP", "EUR"],
      default: "LKR",
    },

    timezone: {
      type: String,
      enum: [
        "Asia/Colombo",
        "Asia/Kolkata",
        "UTC",
        "Europe/London",
      ],
      default: "Asia/Colombo",
    },

    language: {
      type: String,
      enum: ["en", "si", "ta"],
      default: "en",
    },

    // ==========================================
    // DELIVERY SETTINGS
    // ==========================================

    deliveryEnabled: {
      type: Boolean,
      default: true,
    },

    deliveryCharge: {
      type: Number,
      min: 0,
      default: 1500,
    },

    freeDeliveryEnabled: {
      type: Boolean,
      default: false,
    },

    freeDeliveryThreshold: {
      type: Number,
      min: 0,
      default: 100000,
    },

    estimatedDeliveryDays: {
      type: Number,
      min: 1,
      max: 365,
      validate: {
        validator: Number.isInteger,
        message:
          "Estimated delivery days must be a whole number.",
      },
      default: 5,
    },

    // ==========================================
    // OPERATIONAL SETTINGS
    // ==========================================

    storeActive: {
      type: Boolean,
      default: true,
    },

    maintenanceMode: {
      type: Boolean,
      default: false,
    },

    maintenanceMessage: {
      type: String,
      trim: true,
      maxlength: 500,
      default:
        "Our store is temporarily unavailable. Please check back soon.",
    },

    // ==========================================
    // AUDIT INFORMATION
    // ==========================================

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

// ==========================================
// CROSS-FIELD VALIDATION
// ==========================================

storeSettingsSchema.pre("validate", function () {
  if (
    this.maintenanceMode &&
    !this.maintenanceMessage?.trim()
  ) {
    this.invalidate(
      "maintenanceMessage",
      "Maintenance message is required when maintenance mode is enabled."
    );
  }
});

const StoreSettings = mongoose.model(
  "StoreSettings",
  storeSettingsSchema
);

export default StoreSettings;