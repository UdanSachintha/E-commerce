
import mongoose from "mongoose";

const stockMovementSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["increase", "decrease", "set"],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isInteger,
    },

    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },

    newStock: {
      type: Number,
      required: true,
      min: 0,
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    order: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Order",
  default: null,
},

orderNumber: {
  type: String,
  trim: true,
  default: "",
},

movementKey: {
  type: String,
  immutable: true,
  trim: true,
},
  },
  {
    timestamps: true,
  }
);

stockMovementSchema.index(
  {
    movementKey: 1,
  },
  {
    unique: true,

    partialFilterExpression: {
      movementKey: {
        $type: "string",
      },
    },
  }
);

export default mongoose.model(
  "StockMovement",
  stockMovementSchema
);
