
import mongoose from "mongoose";

// ==========================================
// PRODUCT CONSTANTS
// ==========================================

export const PRODUCT_ROOMS = [
  "living-room",
  "bedroom",
  "dining-room",
  "office",
  "outdoor",
  "decor",
];

export const MAX_PRODUCT_IMAGES = 8;

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function generateProductSlug(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);

    return (
      ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function isValidMoney(value) {
  return (
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1000000000 &&
    Math.abs(
      value * 100 - Math.round(value * 100)
    ) < 0.0001
  );
}

// ==========================================
// PRODUCT IMAGE SUB-SCHEMA
// ==========================================


const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,

      validate: {
        validator(value) {
          try {
            const url = new URL(value);

            return ["http:", "https:"].includes(
              url.protocol
            );
          } catch {
            return false;
          }
        },

        message: "Invalid image URL.",
      },
    },

    publicId: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },

    altText: {
      type: String,
      trim: true,
      default: "",
      maxlength: 150,
    },

    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: true,
  }
);

// ==========================================
// PRODUCT DIMENSIONS SUB-SCHEMA
// ==========================================

const dimensionsSchema = new mongoose.Schema(
  {
    width: {
      type: Number,
      default: null,
      min: [0.01, "Width must be greater than zero."],
      max: 100000,
    },

    height: {
      type: Number,
      default: null,
      min: [0.01, "Height must be greater than zero."],
      max: 100000,
    },

    depth: {
      type: Number,
      default: null,
      min: [0.01, "Depth must be greater than zero."],
      max: 100000,
    },

    unit: {
      type: String,
      enum: {
        values: ["cm", "mm", "in"],
        message: "Invalid dimension unit.",
      },
      default: "cm",
    },
  },
  {
    _id: false,
  }
);

const ratingDistributionSchema =
  new mongoose.Schema(
    {
      "1": {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isInteger,
      },

      "2": {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isInteger,
      },

      "3": {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isInteger,
      },

      "4": {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isInteger,
      },

      "5": {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isInteger,
      },
    },
    {
      _id: false,
    }
  );

// ==========================================
// MAIN PRODUCT SCHEMA
// ==========================================

const productSchema = new mongoose.Schema(
  {
    // ======================================
    // BASIC PRODUCT INFORMATION
    // ======================================

    name: {
      type: String,
      required: [true, "Product name is required."],
      trim: true,
      minlength: [
        2,
        "Product name must contain at least 2 characters.",
      ],
      maxlength: [
        150,
        "Product name cannot exceed 150 characters.",
      ],
    },

    slug: {
      type: String,
      required: [true, "Product slug is required."],
      unique: true,
      immutable: true,
      lowercase: true,
      trim: true,
      maxlength: 200,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Invalid product slug.",
      ],
    },

    sku: {
      type: String,
      required: [true, "Product SKU is required."],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
      match: [
        /^[A-Z0-9][A-Z0-9_-]*$/,
        "SKU can contain letters, numbers, hyphens and underscores.",
      ],
    },

    description: {
      type: String,
      required: [
        true,
        "Product description is required.",
      ],
      trim: true,
      minlength: [
        10,
        "Description must contain at least 10 characters.",
      ],
      maxlength: [
        5000,
        "Description cannot exceed 5000 characters.",
      ],
    },

    shortDescription: {
      type: String,
      trim: true,
      default: "",
      maxlength: [
        300,
        "Short description cannot exceed 300 characters.",
      ],
    },

    brand: {
      type: String,
      trim: true,
      default: "VELORA",
      maxlength: 100,
    },

    // ======================================
    // PRODUCT CLASSIFICATION
    // ======================================

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [
        true,
        "Product category is required.",
      ],
    },

    room: {
      type: [
        {
          type: String,
          enum: {
            values: PRODUCT_ROOMS,
            message: "Invalid room type.",
          },
        },
      ],
      default: [],
      validate: {
        validator: function (values) {
          return (
            values.length <= PRODUCT_ROOMS.length &&
            new Set(values).size === values.length
          );
        },
        message: "Room types cannot contain duplicates.",
      },
    },

    tags: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minlength: 1,
          maxlength: 50,
        },
      ],
      default: [],
      validate: {
        validator: function (values) {
          return (
            values.length <= 15 &&
            new Set(values).size === values.length
          );
        },
        message:
          "A product can have up to 15 unique tags.",
      },
    },

    // ======================================
    // PRODUCT PRICING
    // ======================================

    price: {
      type: Number,
      required: [true, "Product price is required."],
      min: [
        0.01,
        "Product price must be greater than zero.",
      ],
      validate: {
        validator: isValidMoney,
        message:
          "Price must be a valid amount with up to 2 decimal places.",
      },
    },

    salePrice: {
      type: Number,
      default: null,
      min: [
        0.01,
        "Sale price must be greater than zero.",
      ],
      validate: {
        validator: function (value) {
          return (
            value === null ||
            (
              isValidMoney(value) &&
              value < this.price
            )
          );
        },
        message:
          "Sale price must be valid and lower than the original price.",
      },
    },

    costPrice: {
      type: Number,
      default: null,
      select: false,
      min: [
        0,
        "Cost price cannot be negative.",
      ],
      validate: {
        validator: function (value) {
          return (
            value === null ||
            isValidMoney(value)
          );
        },
        message: "Invalid product cost price.",
      },
    },

    // ======================================
    // INVENTORY MANAGEMENT
    // ======================================

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Stock cannot be negative."],
      max: 1000000000,
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a whole number.",
      },
    },

    lowStockThreshold: {
      type: Number,
      required: true,
      default: 5,
      min: [
        0,
        "Low-stock threshold cannot be negative.",
      ],
      max: 1000000000,
      validate: {
        validator: Number.isInteger,
        message:
          "Low-stock threshold must be a whole number.",
      },
    },

    // ======================================
    // PRODUCT IMAGES
    // ======================================

    
images: {
  type: [imageSchema],

  default: [],

  validate: [
    {
      validator(images) {
        return images.length <= 8;
      },

      message:
        "A product can contain a maximum of 8 images.",
    },

    {
      validator(images) {
        const publicIds = images
          .map((image) => image.publicId)
          .filter(Boolean);

        return (
          new Set(publicIds).size ===
          publicIds.length
        );
      },

      message:
        "Duplicate image public IDs are not allowed.",
    },

    {
      validator(images) {
        if (images.length === 0) {
          return true;
        }

        return (
          images.filter(
            (image) => image.isPrimary
          ).length === 1
        );
      },

      message:
        "A product gallery must have exactly one primary image.",
    },
  ],
},


    // ======================================
    // FURNITURE SPECIFICATIONS
    // ======================================

    material: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },

    color: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },

    dimensions: {
      type: dimensionsSchema,
      default: () => ({}),
    },

    // Weight is stored in kilograms.

    weight: {
      type: Number,
      default: null,
      min: [
        0.01,
        "Weight must be greater than zero.",
      ],
      max: 100000,
    },

    assemblyRequired: {
      type: Boolean,
      default: false,
    },

    warranty: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },

    careInstructions: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isInteger,
    },

    ratingDistribution: {
      type: ratingDistributionSchema,
      default: () => ({}),
    },

    ratingRevision: {
      type: Number,
      default: 0,
      min: 0,
      select: false,
      validate: Number.isInteger,
    },

    // ======================================
    // PRODUCT STATUS
    // ======================================

    isActive: {
      type: Boolean,
      required: true,
      default: false,
    },

    isFeatured: {
      type: Boolean,
      required: true,
      default: false,
    },
  },

  // ========================================
  // SCHEMA OPTIONS
  // ========================================

  {
    timestamps: true,

    optimisticConcurrency: true,

    toJSON: {
      virtuals: true,
    },

    toObject: {
      virtuals: true,
    },

    id: false,
  }
);

// ==========================================
// PRE-VALIDATION MIDDLEWARE
// ==========================================

productSchema.pre("validate", function () {
  // Generate a stable slug when creating a product.

  if (this.isNew && !this.slug && this.name) {
    const generatedSlug = generateProductSlug(
      this.name
    );

    this.slug =
      generatedSlug ||
      `product-${this._id.toString()}`;
  }

  // Automatically select the first image
  // when no primary image has been selected.

  if (Array.isArray(this.images)) {
    const hasPrimaryImage = this.images.some(
      (image) => image.isPrimary
    );

    if (
      this.images.length > 0 &&
      !hasPrimaryImage
    ) {
      this.images[0].isPrimary = true;
    }
  }

  // Validate discount when either price changes.

  if (
    this.salePrice !== null &&
    this.salePrice !== undefined &&
    this.salePrice >= this.price
  ) {
    this.invalidate(
      "salePrice",
      "Sale price must be lower than the original price."
    );
  }
});

// ==========================================
// VIRTUAL: EFFECTIVE PRICE
// ==========================================

productSchema.virtual("effectivePrice").get(
  function () {
    return this.salePrice ?? this.price;
  }
);

// ==========================================
// VIRTUAL: DISCOUNT PERCENTAGE
// ==========================================

productSchema.virtual("discountPercentage").get(
  function () {
    if (
      this.salePrice === null ||
      this.salePrice === undefined ||
      !this.price ||
      this.salePrice >= this.price
    ) {
      return 0;
    }

    const discount =
      ((this.price - this.salePrice) / this.price) *
      100;

    return Number(discount.toFixed(2));
  }
);

// ==========================================
// VIRTUAL: STOCK STATUS
// ==========================================

productSchema.virtual("stockStatus").get(
  function () {
    if (this.stock === 0) {
      return "out-of-stock";
    }

    if (this.stock <= this.lowStockThreshold) {
      return "low-stock";
    }

    return "in-stock";
  }
);

// ==========================================
// VIRTUAL: PRIMARY IMAGE
// ==========================================

productSchema.virtual("primaryImage").get(
  function () {
    const image = this.images?.find(
      (item) => item.isPrimary
    );

    return image?.url || null;
  }
);

// ==========================================
// VIRTUAL: STOCK AVAILABILITY
// ==========================================

productSchema.virtual("isInStock").get(
  function () {
    return this.stock > 0;
  }
);

// ==========================================
// DATABASE INDEXES
// ==========================================

// Category-based public catalogue queries.

productSchema.index({
  category: 1,
  isActive: 1,
  createdAt: -1,
});

// Featured product queries.

productSchema.index({
  isActive: 1,
  isFeatured: 1,
  createdAt: -1,
});

// Latest products.

productSchema.index({
  isActive: 1,
  createdAt: -1,
});

// Product price filtering.

productSchema.index({
  isActive: 1,
  price: 1,
});

// Inventory queries.

productSchema.index({
  stock: 1,
});

// Room-based product filtering.

productSchema.index({
  room: 1,
  isActive: 1,
});

// Text-based product search.

productSchema.index(
  {
    name: "text",
    description: "text",
    shortDescription: "text",
    brand: "text",
    tags: "text",
  },
  {
    weights: {
      name: 10,
      tags: 5,
      brand: 3,
      shortDescription: 2,
      description: 1,
    },
    name: "product_search_index",
  }
);


productSchema.pre("validate", function () {
  if (!this.images?.length) {
    return;
  }

  const primaryIndex = this.images.findIndex(
    (image) => image.isPrimary
  );

  const selectedIndex =
    primaryIndex === -1 ? 0 : primaryIndex;

  this.images.forEach((image, index) => {
    image.isPrimary = index === selectedIndex;
  });
});


// ==========================================
// EXPORT PRODUCT MODEL
// ==========================================

const Product = mongoose.model(
  "Product",
  productSchema
);


export default Product;
