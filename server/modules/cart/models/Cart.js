import mongoose from "mongoose";

export const MAX_CART_ITEMS = 50;

export const MAX_ITEM_QUANTITY = 99;

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product is required."],
    },

    quantity: {
      type: Number,
      required: [true, "Quantity is required."],
      default: 1,

      min: [
        1,
        "Quantity must be at least 1.",
      ],

      max: [
        MAX_ITEM_QUANTITY,
        `Quantity cannot exceed ${MAX_ITEM_QUANTITY}.`,
      ],

      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer.",
      },
    },

    addedAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },

  {
    _id: false,
  }
);

const cartSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer is required."],
      unique: true,
      immutable: true,
    },

    items: {
      type: [cartItemSchema],

      default: [],

      validate: [
        {
          validator(items) {
            return items.length <= MAX_CART_ITEMS;
          },

          message:
            `Cart cannot contain more than ${MAX_CART_ITEMS} different products.`,
        },

        {
          validator(items) {
            const productIds = items.map(
              (item) => {
                const productId =
                  item.product?._id ||
                  item.product;

                return String(productId);
              }
            );

            return (
              new Set(productIds).size ===
              productIds.length
            );
          },

          message:
            "Duplicate products are not allowed in the cart.",
        },
      ],
    },
  },

  {
    timestamps: true,

    optimisticConcurrency: true,

    toJSON: {
      virtuals: true,
    },

    toObject: {
      virtuals: true,
    },
  }
);

// TOTAL PRODUCT QUANTITY

cartSchema.virtual("totalItems").get(function () {
  return this.items.reduce(
    (total, item) => total + item.quantity,
    0
  );
});

// NUMBER OF DIFFERENT PRODUCTS

cartSchema.virtual("uniqueItems").get(function () {
  return this.items.length;
});

// EMPTY CART STATUS

cartSchema.virtual("isEmpty").get(function () {
  return this.items.length === 0;
});

// FIND A PRODUCT INSIDE THE CART

cartSchema.methods.findItem = function (productId) {
  return this.items.find((item) => {
    const currentProductId =
      item.product?._id || item.product;

    return (
      String(currentProductId) ===
      String(productId)
    );
  });
};

// REMOVE A PRODUCT FROM THE CART

cartSchema.methods.removeItem = function (
  productId
) {
  const previousLength = this.items.length;

  this.items = this.items.filter((item) => {
    const currentProductId =
      item.product?._id || item.product;

    return (
      String(currentProductId) !==
      String(productId)
    );
  });

  return this.items.length !== previousLength;
};

// CLEAR CART

cartSchema.methods.clearItems = function () {
  this.items = [];
};

// FIND OR CREATE CUSTOMER CART

cartSchema.statics.findOrCreate = async function (
  customerId
) {
  const existingCart = await this.findOne({
    customer: customerId,
  });

  if (existingCart) {
    return existingCart;
  }

  try {
    return await this.create({
      customer: customerId,
      items: [],
    });
  } catch (error) {
    if (error.code === 11000) {
      const cart = await this.findOne({
        customer: customerId,
      });

      if (cart) {
        return cart;
      }
    }

    throw error;
  }
};

const Cart =
  mongoose.models.Cart ||
  mongoose.model("Cart", cartSchema);

export default Cart;