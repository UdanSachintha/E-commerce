
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    sku: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: "",
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const shippingAddressSchema =
  new mongoose.Schema(
    {
      fullName: {
        type: String,
        required: true,
        trim: true,
      },

      phone: {
        type: String,
        required: true,
      },

      address: {
        type: String,
        required: true,
      },

      city: {
        type: String,
        required: true,
      },

      postalCode: {
        type: String,
        default: "",
      },

      country: {
        type: String,
        default: "Sri Lanka",
      },
    },
    { _id: false }
  );

const historySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
    },

    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    note: {
      type: String,
      maxlength: 500,
      default: "",
    },

    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      immutable: true,
      default: () =>
        `VEL-${randomUUID().toUpperCase()}`,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: "An order must contain items.",
      },
    },

    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    deliveryCharge: {
      type: Number,
      default: 0,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "LKR",
      enum: ["LKR"],
    },

    paymentMethod: {
      type: String,
      enum: [
        "cash-on-delivery",
        "card",
        "bank-transfer",
      ],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "paid",
        "failed",
        "refunded",
      ],
      default: "pending",
    },

    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending",
      index: true,
    },

    trackingNumber: {
      type: String,
      default: "",
      maxlength: 100,
    },

    cancellationReason: {
      type: String,
      default: "",
      maxlength: 500,
    },

    stockReserved: {
      type: Boolean,
      default: false,
    },

    deliveredAt: Date,

    statusHistory: {
      type: [historySchema],
      default: () => [
        {
          status: "pending",
          note: "Order created",
        },
      ],
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

orderSchema.pre("validate", function () {
  const subtotal = this.items.reduce(
    (sum, item) =>
      sum + Math.round(item.price * 100) *
        item.quantity,
    0
  );

  const total =
    subtotal +
    Math.round(this.deliveryCharge * 100) -
    Math.round(this.discount * 100);

  this.subtotal = subtotal / 100;
  this.total = total / 100;

  if (total < 0) {
    this.invalidate(
      "discount",
      "Discount cannot exceed the order amount."
    );
  }
});

orderSchema.index({
  customer: 1,
  createdAt: -1,
});

orderSchema.index({
  status: 1,
  paymentStatus: 1,
  deliveredAt: 1,
});

orderSchema.index({
  createdAt: -1,
});

export default mongoose.model(
  "Order",
  orderSchema
);
