import mongoose from "mongoose";
import { generateSlug } from "../utils/generateSlug.js";

// ==========================================
// CATEGORY IMAGE SCHEMA
// ==========================================

const categoryImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,

      validate: {
        validator: function (value) {
          try {
            const url = new URL(value);

            return ["http:", "https:"].includes(
              url.protocol
            );
          } catch {
            return false;
          }
        },

        message: "Invalid category image URL.",
      },
    },

    publicId: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    altText: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
  },
  {
    _id: false,
  }
);

// ==========================================
// CATEGORY SCHEMA
// ==========================================

const categorySchema = new mongoose.Schema(
  {
    // CATEGORY NAME

    name: {
      type: String,
      required: [true, "Category name is required."],
      trim: true,
      minlength: [
        2,
        "Category name must contain at least 2 characters.",
      ],
      maxlength: [
        100,
        "Category name cannot exceed 100 characters.",
      ],
    },

    // CATEGORY SLUG

    slug: {
      type: String,
      required: [true, "Category slug is required."],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 150,

      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Category slug is invalid.",
      ],
    },

    // CATEGORY DESCRIPTION

    description: {
      type: String,
      trim: true,
      maxlength: [
        1000,
        "Description cannot exceed 1000 characters.",
      ],
      default: "",
    },

    // PARENT CATEGORY

    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,

      validate: {
        validator: function (value) {
          if (!value) {
            return true;
          }

          return !value.equals(this._id);
        },

        message:
          "A category cannot be its own parent.",
      },
    },

    // CATEGORY IMAGE

    image: {
      type: categoryImageSchema,
      default: null,
    },

    // CATEGORY STATUS

    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },

    // CATEGORY DISPLAY ORDER

    displayOrder: {
      type: Number,
      required: true,
      default: 0,

      min: [
        0,
        "Display order cannot be negative.",
      ],

      max: [
        10000,
        "Display order cannot exceed 10000.",
      ],

      validate: {
        validator: Number.isInteger,

        message:
          "Display order must be an integer.",
      },
    },
  },

  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

// ==========================================
// AUTOMATIC SLUG GENERATION
// ==========================================

categorySchema.pre("validate", function () {
  if (this.isNew && !this.slug && this.name) {
    this.slug = generateSlug(this.name);
  }
});

// ==========================================
// DATABASE INDEXES
// ==========================================

categorySchema.index({
  parentCategory: 1,
  isActive: 1,
  displayOrder: 1,
  name: 1,
});

categorySchema.index({
  isActive: 1,
  displayOrder: 1,
  name: 1,
});

// ==========================================
// CREATE CATEGORY MODEL
// ==========================================

const Category = mongoose.model(
  "Category",
  categorySchema
);

export default Category;