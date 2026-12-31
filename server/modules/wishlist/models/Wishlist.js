import mongoose from "mongoose";

export const MAX_WISHLIST_ITEMS = 100;

const wishlistItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

const wishlistSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      immutable: true,
    },

    items: {
      type: [wishlistItemSchema],
      default: [],

      validate: [
        {
          validator(items) {
            return items.length <= MAX_WISHLIST_ITEMS;
          },

          message: `Wishlist cannot contain more than ${MAX_WISHLIST_ITEMS} products.`,
        },

        {
          validator(items) {
            const productIds = items.map((item) =>
              String(item.product)
            );

            return (
              new Set(productIds).size === productIds.length
            );
          },

          message: "Duplicate wishlist products are not allowed.",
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

wishlistSchema.virtual("totalItems").get(function () {
  return this.items.length;
});

wishlistSchema.statics.findOrCreate = async function (
  customerId
) {
  let wishlist = await this.findOne({
    customer: customerId,
  });

  if (wishlist) {
    return wishlist;
  }

  try {
    wishlist = await this.create({
      customer: customerId,
      items: [],
    });

    return wishlist;
  } catch (error) {
    if (error.code === 11000) {
      const existing = await this.findOne({
        customer: customerId,
      });

      if (existing) {
        return existing;
      }
    }

    throw error;
  }
};

const Wishlist = mongoose.model(
  "Wishlist",
  wishlistSchema
);

export default Wishlist;