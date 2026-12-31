import mongoose from "mongoose";

export const REVIEW_STATUSES = Object.freeze([
  "pending",
  "approved",
  "rejected",
]);

export const MIN_REVIEW_RATING = 1;
export const MAX_REVIEW_RATING = 5;

export const MAX_REVIEW_TITLE_LENGTH = 100;
export const MAX_REVIEW_COMMENT_LENGTH = 2000;

const reviewSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      immutable: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      immutable: true,
    },

    rating: {
      type: Number,
      required: [true, "Rating is required."],
      min: MIN_REVIEW_RATING,
      max: MAX_REVIEW_RATING,

      validate: {
        validator: Number.isInteger,
        message: "Rating must be an integer.",
      },
    },

    title: {
      type: String,
      trim: true,
      maxlength: MAX_REVIEW_TITLE_LENGTH,
      default: "",
    },

    comment: {
      type: String,
      required: [true, "Review comment is required."],
      trim: true,
      minlength: 10,
      maxlength: MAX_REVIEW_COMMENT_LENGTH,
    },

    isVerifiedPurchase: {
      type: Boolean,
      required: true,
      default: false,
      immutable: true,
    },

    status: {
      type: String,
      enum: REVIEW_STATUSES,
      default: "pending",
      required: true,
    },

    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    moderatedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    moderationHistory: [
      {
        _id: false,

        previousStatus: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          required: true,
        },

        status: {
          type: String,
          enum: ["approved", "rejected"],
          required: true,
        },

        moderator: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        reason: {
          type: String,
          maxlength: 500,
          default: "",
        },

        moderatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    isEdited: {
      type: Boolean,
      default: false,
    },

    editedAt: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,

    optimisticConcurrency: true,

    toJSON: {
      virtuals: true,

      transform: (_document, result) => {
        delete result.__v;

        return result;
      },
    },

    toObject: {
      virtuals: true,
    },
  }
);

// --------------------------------------------------
// INDEXES
// --------------------------------------------------

// Prevent duplicate reviews for the same product.
reviewSchema.index(
  {
    customer: 1,
    product: 1,
  },
  {
    unique: true,
    name: "unique_customer_product_review",
  }
);

// Public product review listing.
reviewSchema.index({
  product: 1,
  status: 1,
  createdAt: -1,
  _id: -1,
});

// Rating aggregation and rating filtering.
reviewSchema.index({
  product: 1,
  status: 1,
  rating: 1,
});

// Customer review history.
reviewSchema.index({
  customer: 1,
  createdAt: -1,
});

// Admin moderation listing.
reviewSchema.index({
  status: 1,
  createdAt: -1,
});

// Find reviews associated with an order.
reviewSchema.index({
  order: 1,
});

// --------------------------------------------------
// VIRTUALS
// --------------------------------------------------

reviewSchema.virtual("isApproved").get(function () {
  return this.status === "approved";
});

reviewSchema.virtual("isPending").get(function () {
  return this.status === "pending";
});

// --------------------------------------------------
// VALIDATION
// --------------------------------------------------

reviewSchema.pre("validate", function () {
  if (this.isVerifiedPurchase !== true) {
    this.invalidate(
      "isVerifiedPurchase",
      "A verified purchase is required."
    );
  }

  if (this.status === "pending") {
    this.moderatedBy = null;
    this.moderatedAt = null;
    this.rejectionReason = "";
  }

  if (
    this.status === "approved" ||
    this.status === "rejected"
  ) {
    if (!this.moderatedBy) {
      this.invalidate(
        "moderatedBy",
        "Moderator is required."
      );
    }

    if (!this.moderatedAt) {
      this.invalidate(
        "moderatedAt",
        "Moderation date is required."
      );
    }
  }

  if (this.status === "approved") {
    this.rejectionReason = "";
  }

  if (
    this.status === "rejected" &&
    !this.rejectionReason?.trim()
  ) {
    this.invalidate(
      "rejectionReason",
      "Rejection reason is required."
    );
  }

  if (this.isEdited && !this.editedAt) {
    this.invalidate(
      "editedAt",
      "Edit date is required."
    );
  }
});

// --------------------------------------------------
// INSTANCE METHODS
// --------------------------------------------------

reviewSchema.methods.resetModeration = function () {
  this.status = "pending";
  this.moderatedBy = null;
  this.moderatedAt = null;
  this.rejectionReason = "";

  return this;
};

reviewSchema.methods.approve = function (adminId) {
  this.status = "approved";
  this.moderatedBy = adminId;
  this.moderatedAt = new Date();
  this.rejectionReason = "";

  return this;
};

reviewSchema.methods.reject = function (
  adminId,
  reason
) {
  this.status = "rejected";
  this.moderatedBy = adminId;
  this.moderatedAt = new Date();
  this.rejectionReason = reason;

  return this;
};

const Review =
  mongoose.models.Review ||
  mongoose.model("Review", reviewSchema);

export default Review;