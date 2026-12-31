import mongoose from "mongoose";

import generateOrderNumber from
  "../utils/generateOrderNumber.js";

import {
  MAX_ORDER_AMOUNT,
  MAX_ORDER_QUANTITY,
  MAX_ORDER_ITEMS,
  isValidMoney,
  toCents,
  calculateItemTotals,
  calculateOrderTotals,
} from "../utils/orderCalculations.js";

// ORDER CONSTANTS

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

export const PAYMENT_STATUSES = [
  "pending",
  "processing",
  "paid",
  "failed",
  "partially-refunded",
  "refunded",
];

export const PAYMENT_METHODS = [
  "cash-on-delivery",
  "card",
  "bank-transfer",
];

export const INVENTORY_STATUSES = [
  "not-deducted",
  "deducted",
  "restored",
];

export const ORDER_STATUS_TRANSITIONS = {
  pending: [
    "confirmed",
    "cancelled",
  ],

  confirmed: [
    "processing",
    "cancelled",
  ],

  processing: [
    "shipped",
    "cancelled",
  ],

  shipped: [
    "delivered",
  ],

  delivered: [
    "returned",
  ],

  cancelled: [],

  returned: [],
};

// SHARED MONEY FIELD

function moneyField(defaultValue = 0) {
  return {
    type: Number,

    required: true,

    default: defaultValue,

    min: 0,

    max: MAX_ORDER_AMOUNT,

    validate: {
      validator: isValidMoney,

      message: "Invalid monetary amount.",
    },
  };
}

// CUSTOMER SNAPSHOT SCHEMA

const customerSnapshotSchema =
  new mongoose.Schema(
    {
      fullName: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
      },

      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,

        match: [
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
          "Invalid email address.",
        ],
      },

      phone: {
        type: String,
        required: true,
        trim: true,

        match: [
          /^\+[1-9]\d{6,14}$/,
          "Phone number must use international format.",
        ],
      },
    },

    {
      _id: false,
    }
  );

// ORDER ITEM SNAPSHOT SCHEMA

const orderItemSchema =
  new mongoose.Schema(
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

        maxlength: 150,
      },

      slug: {
        type: String,

        required: true,

        trim: true,

        maxlength: 200,
      },

      sku: {
        type: String,

        required: true,

        trim: true,

        uppercase: true,

        maxlength: 50,
      },

      image: {
        type: String,

        default: "",

        maxlength: 2048,
      },

      category: {
        type: mongoose.Schema.Types.ObjectId,

        ref: "Category",

        default: null,
      },

      categoryName: {
        type: String,

        trim: true,

        maxlength: 100,

        default: "",
      },

      price: {
        ...moneyField(),

        min: 0.01,
      },

      salePrice: {
        type: Number,

        default: null,

        validate: {
          validator(value) {
            return (
              value === null ||
              (
                isValidMoney(value) &&
                value > 0 &&
                value < this.price
              )
            );
          },

          message: "Invalid sale price.",
        },
      },

      unitPrice: moneyField(),

      quantity: {
        type: Number,

        required: true,

        min: 1,

        max: MAX_ORDER_QUANTITY,

        validate: {
          validator: Number.isInteger,

          message: "Quantity must be an integer.",
        },
      },

      originalSubtotal: moneyField(),

      discount: moneyField(),

      subtotal: moneyField(),
    }
  );

// DELIVERY ADDRESS SNAPSHOT

const deliveryAddressSchema =
  new mongoose.Schema(
    {
      fullName: {
        type: String,

        required: true,

        trim: true,

        minlength: 2,

        maxlength: 100,
      },

      phone: {
        type: String,

        required: true,

        trim: true,

        match: [
          /^\+[1-9]\d{6,14}$/,
          "Invalid international phone number.",
        ],
      },

      alternativePhone: {
        type: String,

        trim: true,

        default: "",

        validate: {
          validator(value) {
            return (
              value === "" ||
              /^\+[1-9]\d{6,14}$/.test(value)
            );
          },

          message: "Invalid alternative phone number.",
        },
      },

      addressLine1: {
        type: String,

        required: true,

        trim: true,

        maxlength: 200,
      },

      addressLine2: {
        type: String,

        trim: true,

        maxlength: 200,

        default: "",
      },

      city: {
        type: String,

        required: true,

        trim: true,

        maxlength: 100,
      },

      district: {
        type: String,

        required: true,

        trim: true,

        maxlength: 100,
      },

      province: {
        type: String,

        required: true,

        enum: [
          "Western",
          "Central",
          "Southern",
          "Northern",
          "Eastern",
          "North Western",
          "North Central",
          "Uva",
          "Sabaragamuwa",
        ],
      },

      postalCode: {
        type: String,

        required: true,

        trim: true,

        match: [
          /^\d{5}$/,
          "Invalid Sri Lankan postal code.",
        ],
      },

      country: {
        type: String,

        enum: ["Sri Lanka"],

        default: "Sri Lanka",

        required: true,
      },

      deliveryInstructions: {
        type: String,

        trim: true,

        maxlength: 500,

        default: "",
      },
    },

    {
      _id: false,
    }
  );

// SHIPPING INFORMATION

const shippingSchema =
  new mongoose.Schema(
    {
      method: {
        type: String,

        enum: [
          "standard",
          "express",
          "store-pickup",
        ],

        default: "standard",

        required: true,
      },

      charge: moneyField(),

      estimatedDeliveryDays: {
        type: Number,

        required: true,

        min: 0,

        max: 365,

        default: 5,

        validate: Number.isInteger,
      },

      estimatedDeliveryDate: {
        type: Date,

        default: null,
      },

      carrier: {
        type: String,

        trim: true,

        maxlength: 100,

        default: "",
      },

      trackingNumber: {
        type: String,

        trim: true,

        maxlength: 100,

        default: "",
      },

      shippedAt: {
        type: Date,

        default: null,
      },

      deliveredAt: {
        type: Date,

        default: null,
      },
    },

    {
      _id: false,
    }
  );

// ORDER TOTALS

const orderTotalsSchema =
  new mongoose.Schema(
    {
      originalSubtotal: moneyField(),

      productDiscount: moneyField(),

      subtotal: moneyField(),

      couponDiscount: moneyField(),

      totalDiscount: moneyField(),

      shippingCharge: moneyField(),

      tax: moneyField(),

      grandTotal: moneyField(),

      totalItems: {
        type: Number,

        required: true,

        min: 1,

        max: MAX_ORDER_ITEMS,

        validate: Number.isInteger,
      },

      totalQuantity: {
        type: Number,

        required: true,

        min: 1,

        max:
          MAX_ORDER_ITEMS *
          MAX_ORDER_QUANTITY,

        validate: Number.isInteger,
      },
    },

    {
      _id: false,
    }
  );

// PAYMENT INFORMATION

const paymentSchema =
  new mongoose.Schema(
    {
      method: {
        type: String,

        enum: PAYMENT_METHODS,

        required: true,
      },

      status: {
        type: String,

        enum: PAYMENT_STATUSES,

        default: "pending",

        required: true,
      },

      provider: {
        type: String,

        trim: true,

        maxlength: 100,

        default: "",
      },

      transactionId: {
        type: String,

        trim: true,

        maxlength: 200,

        default: "",
      },

      amountPaid: moneyField(),

      refundedAmount: moneyField(),

      paidAt: {
        type: Date,

        default: null,
      },

      refundedAt: {
        type: Date,

        default: null,
      },

      failureReason: {
        type: String,

        trim: true,

        maxlength: 500,

        default: "",
      },
    },

    {
      _id: false,
    }
  );

// INVENTORY INFORMATION

const inventorySchema =
  new mongoose.Schema(
    {
      status: {
        type: String,

        enum: INVENTORY_STATUSES,

        default: "not-deducted",

        required: true,
      },

      deductedAt: {
        type: Date,

        default: null,
      },

      restoredAt: {
        type: Date,

        default: null,
      },

      restorationReason: {
        type: String,

        trim: true,

        maxlength: 500,

        default: "",
      },
    },

    {
      _id: false,
    }
  );

// ORDER STATUS HISTORY

const statusHistorySchema =
  new mongoose.Schema(
    {
      status: {
        type: String,

        enum: ORDER_STATUSES,

        required: true,
      },

      changedBy: {
        type: mongoose.Schema.Types.ObjectId,

        ref: "User",

        default: null,
      },

      actor: {
        type: String,

        enum: [
          "customer",
          "admin",
          "system",
        ],

        required: true,
      },

      note: {
        type: String,

        trim: true,

        maxlength: 500,

        default: "",
      },

      changedAt: {
        type: Date,

        default: Date.now,

        required: true,
      },
    }
  );

// MAIN ORDER SCHEMA

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,

      required: true,

      unique: true,

      immutable: true,

      default: () => generateOrderNumber(),

      match: [
        /^VEL-\d{8}-[A-F0-9]{8}$/,
        "Invalid order number.",
      ],
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: true,

      immutable: true,
    },

    customerSnapshot: {
      type: customerSnapshotSchema,

      required: true,

      immutable: true,
    },

    items: {
      type: [orderItemSchema],

      required: true,

      immutable: true,

      validate: [
        {
          validator(items) {
            return (
              Array.isArray(items) &&
              items.length > 0 &&
              items.length <= MAX_ORDER_ITEMS
            );
          },

          message: "Invalid number of order items.",
        },

        {
          validator(items) {
            const productIds = items.map(
              (item) => String(item.product)
            );

            return (
              new Set(productIds).size ===
              productIds.length
            );
          },

          message: "Duplicate order products.",
        },
      ],
    },

    deliveryAddress: {
      type: deliveryAddressSchema,

      required: true,

      immutable: true,
    },

    shipping: {
      type: shippingSchema,

      required: true,
    },

    totals: {
      type: orderTotalsSchema,

      required: true,

      immutable: true,
    },

    currency: {
      type: String,

      enum: ["LKR"],

      default: "LKR",

      immutable: true,

      required: true,
    },

    couponCode: {
      type: String,

      trim: true,

      uppercase: true,

      maxlength: 50,

      default: "",

      immutable: true,
    },

    payment: {
      type: paymentSchema,

      required: true,
    },

    orderStatus: {
      type: String,

      enum: ORDER_STATUSES,

      default: "pending",

      required: true,
    },

    inventory: {
      type: inventorySchema,

      default: () => ({}),

      required: true,
    },

    statusHistory: {
      type: [statusHistorySchema],

      default: [],
    },

    customerNote: {
      type: String,

      trim: true,

      maxlength: 500,

      default: "",

      immutable: true,
    },

    adminNote: {
      type: String,

      trim: true,

      maxlength: 2000,

      default: "",
    },

    cancellationReason: {
      type: String,

      trim: true,

      maxlength: 500,

      default: "",
    },

    cancelledAt: {
      type: Date,

      default: null,
    },

    returnedAt: {
      type: Date,

      default: null,
    },

    idempotencyKey: {
      type: String,

      required: true,

      immutable: true,

      trim: true,

      minlength: 16,

      maxlength: 128,

      match: [
        /^[A-Za-z0-9_-]+$/,
        "Invalid idempotency key.",
      ],

      select: false,
    },

    requestHash: {
      type: String,

      required: true,

      immutable: true,

      match: [
        /^[a-f0-9]{64}$/,
        "Invalid checkout request hash.",
      ],

      select: false,
    },
    
    inventory: {
  deducted: {
    type: Boolean,
    default: false,
  },

  deductedAt: {
    type: Date,
    default: null,
  },

  restored: {
    type: Boolean,
    default: false,
  },

  restoredAt: {
    type: Date,
    default: null,
  },
},

confirmedAt: {
  type: Date,
  default: null,
},

processingAt: {
  type: Date,
  default: null,
},

shippedAt: {
  type: Date,
  default: null,
},

deliveredAt: {
  type: Date,
  default: null,
},

cancelledAt: {
  type: Date,
  default: null,
},

cancellationReason: {
  type: String,
  trim: true,
  maxlength: 500,
  default: "",
},

  },

  {
    timestamps: true,

    optimisticConcurrency: true,

    toJSON: {
      virtuals: true,

      transform(_document, result) {
        delete result.idempotencyKey;

        delete result.requestHash;

        delete result.__v;

        return result;
      },
    },

    toObject: {
      virtuals: true,
    },
  }
);

// DATABASE INDEXES

orderSchema.index(
  {
    customer: 1,
    idempotencyKey: 1,
  },

  {
    unique: true,

    partialFilterExpression: {
      idempotencyKey: {
        $type: "string",
      },
    },
  }
);

orderSchema.index({
  customer: 1,
  createdAt: -1,
   _id: -1,
});

orderSchema.index(
  {
    customer: 1,
    orderStatus: 1,
    "items.product": 1,
    "shipping.deliveredAt": -1,
  },
  {
    name: "verified_purchase_lookup",
  }
);

orderSchema.index({
  customer: 1,
  "payment.status": 1,
  createdAt: -1,
});

orderSchema.index({
  "items.product": 1,
});

orderSchema.index({
  createdAt: -1,
});

orderSchema.index({
  customer: 1,
  "totals.grandTotal": -1,
  _id: -1,
});

// VIRTUAL FIELDS

orderSchema.virtual("totalAmount").get(
  function () {
    return this.totals?.grandTotal ?? 0;
  }
);

orderSchema.virtual("totalQuantity").get(
  function () {
    return this.totals?.totalQuantity ?? 0;
  }
);

orderSchema.virtual("paymentStatus").get(
  function () {
    return this.payment?.status;
  }
);

orderSchema.virtual("paymentMethod").get(
  function () {
    return this.payment?.method;
  }
);

orderSchema.virtual("isPaid").get(
  function () {
    return this.payment?.status === "paid";
  }
);

orderSchema.virtual("canCancel").get(
  function () {
    return [
      "pending",
      "confirmed",
      "processing",
    ].includes(this.orderStatus);
  }
);

// VALIDATE ORDER CONSISTENCY

orderSchema.pre("validate", function () {
  // VALIDATE ITEM SNAPSHOT TOTALS

  for (const [index, item] of
    (this.items || []).entries()
  ) {
    try {
      const expected = calculateItemTotals({
        price: item.price,

        salePrice: item.salePrice,

        quantity: item.quantity,
      });

      for (const field of [
        "unitPrice",
        "originalSubtotal",
        "discount",
        "subtotal",
      ]) {
        if (
          !isValidMoney(item[field]) ||
          toCents(item[field]) !==
            toCents(expected[field])
        ) {
          this.invalidate(
            `items.${index}.${field}`,

            `Incorrect order item ${field}.`
          );
        }
      }
    } catch (error) {
      this.invalidate(
        `items.${index}`,

        error.message
      );
    }
  }

  // VALIDATE COMPLETE ORDER TOTALS

  if (
    this.items?.length &&
    this.totals &&
    this.shipping
  ) {
    try {
      const expectedTotals =
        calculateOrderTotals({
          items: this.items,

          shippingCharge:
            this.shipping.charge,

          couponDiscount:
            this.totals.couponDiscount,

          tax: this.totals.tax,
        });

      for (const [field, expected] of
        Object.entries(expectedTotals)
      ) {
        const actual = this.totals[field];

        if (
          !isValidMoney(actual) ||
          toCents(actual) !== toCents(expected)
        ) {
          this.invalidate(
            `totals.${field}`,

            `Incorrect order ${field}.`
          );
        }
      }
    } catch (error) {
      this.invalidate(
        "totals",

        error.message
      );
    }
  }

  // VALIDATE PAYMENT

  if (this.payment && this.totals) {
    const {
      amountPaid,
      refundedAmount,
      status,
      paidAt,
      refundedAt,
    } = this.payment;

    const grandTotal =
      this.totals.grandTotal;

    if (amountPaid > grandTotal) {
      this.invalidate(
        "payment.amountPaid",

        "Paid amount cannot exceed order total."
      );
    }

    if (refundedAmount > amountPaid) {
      this.invalidate(
        "payment.refundedAmount",

        "Refund cannot exceed paid amount."
      );
    }

    if (
      status === "paid" &&
      (
        amountPaid !== grandTotal ||
        refundedAmount !== 0 ||
        !paidAt
      )
    ) {
      this.invalidate(
        "payment.status",

        "Paid order requires full payment and payment date."
      );
    }

    if (
      ["pending", "processing", "failed"]
        .includes(status) &&
      (
        amountPaid !== 0 ||
        refundedAmount !== 0
      )
    ) {
      this.invalidate(
        "payment.status",

        "Unpaid order cannot contain captured payments."
      );
    }

    if (
      status === "partially-refunded" &&
      (
        amountPaid !== grandTotal ||
        refundedAmount <= 0 ||
        refundedAmount >= amountPaid ||
        !paidAt ||
        !refundedAt
      )
    ) {
      this.invalidate(
        "payment.status",

        "Invalid partial refund."
      );
    }

    if (
      status === "refunded" &&
      (
        amountPaid !== grandTotal ||
        amountPaid <= 0 ||
        refundedAmount !== amountPaid ||
        !paidAt ||
        !refundedAt
      )
    ) {
      this.invalidate(
        "payment.status",

        "Invalid full refund."
      );
    }
  }

  // VALIDATE INVENTORY STATE

  if (this.inventory) {
    const {
      deducted,
      restored,
      deductedAt,
      restoredAt,
    } = this.inventory;
    const status = restored ? "restored" : deducted ? "deducted" : "not-deducted";

    if (
      status === "not-deducted" &&
      (deductedAt || restoredAt)
    ) {
      this.invalidate(
        "inventory.status",

        "Undeducted inventory cannot have deduction dates."
      );
    }

    if (
      status === "deducted" &&
      (!deductedAt || restoredAt)
    ) {
      this.invalidate(
        "inventory.status",

        "Invalid stock deduction state."
      );
    }

    if (
      status === "restored" &&
      (
        !deductedAt ||
        !restoredAt ||
        restoredAt < deductedAt
      )
    ) {
      this.invalidate(
        "inventory.status",

        "Invalid stock restoration state."
      );
    }

    if (
      [
        "confirmed",
        "processing",
        "shipped",
        "delivered",
      ].includes(this.orderStatus) &&
      status !== "deducted"
    ) {
      this.invalidate(
        "inventory.status",

        "Order requires deducted inventory."
      );
    }

    if (
      this.orderStatus === "cancelled" &&
      status === "deducted"
    ) {
      this.invalidate(
        "inventory.status",

        "Cancelled order requires stock restoration."
      );
    }

    if (
      status === "restored" &&
      !["cancelled", "returned"]
        .includes(this.orderStatus)
    ) {
      this.invalidate(
        "inventory.status",

        "Stock restoration requires cancellation or return."
      );
    }
  }

  // VALIDATE CANCELLATION

  if (this.orderStatus === "cancelled") {
    if (!this.cancelledAt) {
      this.invalidate(
        "cancelledAt",

        "Cancellation date is required."
      );
    }

    if (!this.cancellationReason?.trim()) {
      this.invalidate(
        "cancellationReason",

        "Cancellation reason is required."
      );
    }
  }

  // VALIDATE SHIPPING DATES

  if (
    ["shipped", "delivered", "returned"]
      .includes(this.orderStatus) &&
    !this.shipping?.shippedAt
  ) {
    this.invalidate(
      "shipping.shippedAt",

      "Shipping date is required."
    );
  }

  if (
    ["delivered", "returned"]
      .includes(this.orderStatus) &&
    !this.shipping?.deliveredAt
  ) {
    this.invalidate(
      "shipping.deliveredAt",

      "Delivery date is required."
    );
  }

  if (
    this.shipping?.shippedAt &&
    this.shipping?.deliveredAt &&
    this.shipping.deliveredAt <
      this.shipping.shippedAt
  ) {
    this.invalidate(
      "shipping.deliveredAt",

      "Delivery cannot occur before shipping."
    );
  }

  if (
    this.orderStatus === "returned" &&
    !this.returnedAt
  ) {
    this.invalidate(
      "returnedAt",

      "Return date is required."
    );
  }

  // INITIAL STATUS HISTORY

  if (
    this.isNew &&
    this.statusHistory.length === 0
  ) {
    this.statusHistory.push({
      status: this.orderStatus,

      changedBy: this.customer,

      actor: "customer",

      note: "Order placed.",

      changedAt: new Date(),
    });
  }

  // VALIDATE CURRENT STATUS HISTORY

  const latestHistory =
    this.statusHistory.at(-1);

  if (
    !latestHistory ||
    latestHistory.status !== this.orderStatus
  ) {
    this.invalidate(
      "statusHistory",

      "Latest history must match current order status."
    );
  }
});

// CHECK STATUS TRANSITION

orderSchema.methods.canTransitionTo =
  function (nextStatus) {
    const allowed =
      ORDER_STATUS_TRANSITIONS[
        this.orderStatus
      ] || [];

    return allowed.includes(nextStatus);
  };

// UPDATE ORDER STATUS

orderSchema.methods.transitionStatus =
  function (
    nextStatus,
    {
      changedBy = null,

      actor = "system",

      note = "",
    } = {}
  ) {
    if (this.orderStatus === nextStatus) {
      return this;
    }

    if (!this.canTransitionTo(nextStatus)) {
      throw new Error(
        `Cannot change order status from ${this.orderStatus} to ${nextStatus}.`
      );
    }

    const now = new Date();

    if (nextStatus === "cancelled") {
      if (!note.trim()) {
        throw new Error(
          "Cancellation reason is required."
        );
      }

      if (
        this.inventory.status === "deducted"
      ) {
        throw new Error(
          "Restore inventory in a transaction before cancelling."
        );
      }

      this.cancelledAt = now;

      this.cancellationReason = note.trim();
    }

    if (nextStatus === "shipped") {
      this.shipping.shippedAt = now;
    }

    if (nextStatus === "delivered") {
      this.shipping.deliveredAt = now;
    }

    if (nextStatus === "returned") {
      this.returnedAt = now;
    }

    this.orderStatus = nextStatus;

    this.statusHistory.push({
      status: nextStatus,

      changedBy,

      actor,

      note,

      changedAt: now,
    });

    return this;
  };

// RECORD INVENTORY DEDUCTION

orderSchema.methods.markInventoryDeducted =
  function () {
    if (
      this.inventory.status !== "not-deducted"
    ) {
      throw new Error(
        "Inventory has already been processed."
      );
    }

    if (
      ["cancelled", "returned"]
        .includes(this.orderStatus)
    ) {
      throw new Error(
        "Cannot deduct stock for a closed order."
      );
    }

    this.inventory.status = "deducted";

    this.inventory.deductedAt = new Date();

    return this;
  };

// RECORD INVENTORY RESTORATION

orderSchema.methods.markInventoryRestored =
  function (reason) {
    if (
      this.inventory.status !== "deducted"
    ) {
      throw new Error(
        "Only deducted inventory can be restored."
      );
    }

    if (
      typeof reason !== "string" ||
      !reason.trim()
    ) {
      throw new Error(
        "Stock restoration reason is required."
      );
    }

    this.inventory.status = "restored";

    this.inventory.restoredAt = new Date();

    this.inventory.restorationReason =
      reason.trim();

    return this;
  };

// RECORD SUCCESSFUL PAYMENT

orderSchema.methods.markAsPaid =
  function ({
    provider = "",

    transactionId = "",
  } = {}) {
    if (this.payment.status === "paid") {
      return this;
    }

    if (
      !["pending", "processing", "failed"]
        .includes(this.payment.status)
    ) {
      throw new Error(
        "Payment cannot be completed in its current state."
      );
    }

    if (
      ["cancelled", "returned"]
        .includes(this.orderStatus)
    ) {
      throw new Error(
        "Cannot complete payment for a closed order."
      );
    }

    if (
      this.payment.method !== "cash-on-delivery" &&
      (!provider || !transactionId)
    ) {
      throw new Error(
        "Verified payment reference is required."
      );
    }

    this.payment.status = "paid";

    this.payment.provider = provider;

    this.payment.transactionId =
      transactionId;

    this.payment.amountPaid =
      this.totals.grandTotal;

    this.payment.refundedAmount = 0;

    this.payment.paidAt = new Date();

    this.payment.failureReason = "";

    return this;
  };

// FIND EXISTING IDEMPOTENT ORDER

orderSchema.statics.findByIdempotencyKey =
  function (
    customerId,
    idempotencyKey,
    session = null
  ) {
    const query = this.findOne({
      customer: customerId,

      idempotencyKey,
    }).select("+requestHash");

    if (session) {
      query.session(session);
    }

    return query;
  };

const Order = mongoose.model(
  "Order",

  orderSchema
);

export default Order;
