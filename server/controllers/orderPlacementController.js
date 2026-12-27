import mongoose from "mongoose";

import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import User from "../models/user.js";

import {
  revalidateCheckout,
} from "./checkoutController.js";

import {
  createCartFingerprint,
} from "../utils/checkoutUtils.js";

import {
  shippingError,
} from "../utils/shippingUtils.js";

import {
  createOrderRequestHash,
  assertMatchingRequest,
  createOrderItems,
  formatPlacedOrder,
  isDuplicateKeyError,
  isUnknownCommitResult,
} from "../utils/orderPlacementUtils.js";

import {
  deductOrderInventory,
} from "../utils/inventoryTransaction.js";

import {
  queueOrderPlaced,
} from "../services/notificationEventService.js";

// TRANSACTION CONFIGURATION

const TRANSACTION_OPTIONS = {
  readPreference: "primary",

  readConcern: {
    level: "snapshot",
  },

  writeConcern: {
    w: "majority",
  },
};

// FIND PREVIOUSLY CREATED ORDER

async function findExistingOrder({
  customerId,
  idempotencyKey,
  requestHash,
  session = null,
}) {
  const order = await Order.findOne({
    customer: customerId,

    idempotencyKey,
  }).select("+requestHash").session(session);

  if (!order) {
    return null;
  }

  assertMatchingRequest(
    order,
    requestHash
  );

  return order;
}

// CLEAR PURCHASED CART

async function clearPurchasedCart({
  customerId,
  expectedFingerprint,
  session,
}) {
  const cart = await Cart.findOne({
    customer: customerId,
  }).session(session);

  if (!cart || cart.items.length === 0) {
    throw shippingError(
      409,
      "CART_CHANGED",
      "Your shopping cart has changed."
    );
  }

  const currentFingerprint =
    createCartFingerprint(
      cart.items.map((item) => ({
        productId: item.product,

        quantity: item.quantity,
      }))
    );

  if (
    currentFingerprint !== expectedFingerprint
  ) {
    throw shippingError(
      409,
      "CART_CHANGED",
      "Your shopping cart has changed."
    );
  }

  const result = await Cart.updateOne(
    {
      _id: cart._id,

      customer: customerId,

      __v: cart.__v,
    },

    {
      $set: {
        items: [],
      },

      $inc: {
        __v: 1,
      },
    },

    {
      session,

      runValidators: true,
    }
  );

  if (result.modifiedCount !== 1) {
    throw shippingError(
      409,
      "CART_CONFLICT",
      "Your cart was updated by another request."
    );
  }
}

// CREATE ORDER DOCUMENT

function buildOrderDocument({
  customer,
  checkout,
  idempotencyKey,
  requestHash,
}) {
  return new Order({
    customer: customer._id,

    customerSnapshot: {
      fullName: customer.fullName,

      email: customer.email,
      phone: checkout.deliveryAddress.phone,
    },

    items: createOrderItems(
      checkout.items
    ),

    deliveryAddress: {
      ...checkout.deliveryAddress,
    },

    shipping: {
      method: checkout.shipping.method,
      charge: checkout.shipping.shippingCharge,
      estimatedDeliveryDays: checkout.shipping.estimatedDeliveryDays,
      estimatedDeliveryDate: checkout.shipping.estimatedDeliveryDate,
    },

    totals: {
      ...checkout.totals,
      totalItems: checkout.itemCount,
      totalQuantity: checkout.totalQuantity,
    },

    currency: checkout.currency,

    payment: {
      method: "cash-on-delivery",

      status: "pending",

      amountPaid: 0,
    },

    orderStatus: "pending",

    inventory: {
      deducted: false,

      deductedAt: null,

      restored: false,

      restoredAt: null,
    },

    idempotencyKey,

    requestHash,
  });
}

// EXECUTE ORDER PLACEMENT

export async function executeOrderPlacement({
  customerId,
  checkoutToken,
  idempotencyKey,
}) {
  const requestHash =
    createOrderRequestHash({
      customerId,

      checkoutToken,

      idempotencyKey,
    });

  // CHECK EXISTING ORDER BEFORE TOKEN EXPIRY

  const existingOrder =
    await findExistingOrder({
      customerId,

      idempotencyKey,

      requestHash,
    });

  if (existingOrder) {
    return {
      order: existingOrder,

      replayed: true,
    };
  }

  const session =
    await mongoose.startSession();

  try {
    const result = await session.withTransaction(
      async () => {
        // CHECK AGAIN INSIDE TRANSACTION

        const previousOrder =
          await findExistingOrder({
            customerId,

            idempotencyKey,

            requestHash,

            session,
          });

        if (previousOrder) {
          return {
            order: previousOrder,

            replayed: true,
          };
        }

        // VERIFY CURRENT CUSTOMER

        const customer = await User.findOne({
          _id: customerId,

          role: "customer",

          isActive: true,
        }).session(session);

        if (!customer) {
          throw shippingError(
            401,
            "CUSTOMER_UNAVAILABLE",
            "Your customer account is unavailable."
          );
        }

        // REVALIDATE CHECKOUT

        const validation =
          await revalidateCheckout({
            customerId,

            checkoutToken,

            idempotencyKey,

            session,
          });

        if (!validation.valid) {
          const error = shippingError(
            409,
            "CHECKOUT_CHANGED",
            "Your checkout has changed. Please review the updated information."
          );

          error.changes = validation.changes;

          throw error;
        }

        const checkout =
          validation.currentData.checkout;

        if (checkout.payment.method !== "cod") {
          throw shippingError(
            422,
            "PAYMENT_METHOD_UNAVAILABLE",
            "Only Cash on Delivery is currently supported."
          );
        }

        if (!checkout.canPlaceOrder) {
          throw shippingError(
            409,
            "CHECKOUT_NOT_AVAILABLE",
            "Your checkout is not eligible for order placement."
          );
        }

        // CREATE UNSAVED ORDER DOCUMENT

        const order = buildOrderDocument({
          customer,

          checkout,

          idempotencyKey,

          requestHash,
        });

        // VALIDATE ORDER BEFORE INVENTORY WRITES

        await order.validate();

        // ATOMIC INVENTORY DEDUCTION

        await deductOrderInventory({
          order,

          actorId: customerId,

          session,
        });

        // SAVE ORDER

        await order.save({
          session,
        });

        await queueOrderPlaced(order, session);

        // CLEAR PURCHASED CART

        await clearPurchasedCart({
          customerId,

          expectedFingerprint:
            validation.currentData.snapshot
              .cartFingerprint,

          session,
        });

        return {
          order,

          replayed: false,
        };
      },

      TRANSACTION_OPTIONS
    );

    return result;
  } catch (error) {
    // RECOVER DUPLICATE OR UNCERTAIN COMMIT

    if (
      isDuplicateKeyError(error) ||
      isUnknownCommitResult(error)
    ) {
      const recoveredOrder =
        await findExistingOrder({
          customerId,

          idempotencyKey,

          requestHash,
        });

      if (recoveredOrder) {
        return {
          order: recoveredOrder,

          replayed: true,
        };
      }

      if (isUnknownCommitResult(error)) {
        throw shippingError(
          503,
          "ORDER_RESULT_UNKNOWN",
          "Order placement could not be confirmed. Retry using the same checkout token and idempotency key."
        );
      }

      throw shippingError(
        409,
        "ORDER_CREATION_CONFLICT",
        "Order creation encountered a conflict. Retry the same request."
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
}

// HANDLE ORDER ERRORS

function handleOrderPlacementError(res, error) {
  if (error.status) {
    return res.status(error.status).json({
      success: false,

      code: error.code,

      message: error.message,

      ...(error.issues
        ? { issues: error.issues }
        : {}),

      ...(error.changes
        ? { changes: error.changes }
        : {}),
    });
  }

  if (
    error.name === "VersionError" ||
    error.hasErrorLabel?.(
      "TransientTransactionError"
    )
  ) {
    return res.status(409).json({
      success: false,

      code: "ORDER_CONFLICT",

      message:
        "A concurrent update occurred. Retry using the same checkout information.",
    });
  }

  console.error(
    "Order placement failed:",
    error
  );

  return res.status(500).json({
    success: false,

    code: "ORDER_PLACEMENT_FAILED",

    message:
      "Unable to place your order. Retry using the same checkout information.",
  });
}

// PLACE CUSTOMER ORDER
// POST /api/checkout/place-order

export async function placeOrder(req, res) {
  try {
    const customerId = req.user._id;

    const {
      checkoutToken,
      idempotencyKey,
    } = req.validatedCheckout;

    const result =
      await executeOrderPlacement({
        customerId,

        checkoutToken,

        idempotencyKey,
      });

    res.set(
      "Cache-Control",
      "no-store"
    );

    return res
      .status(result.replayed ? 200 : 201)
      .json({
        success: true,

        message: result.replayed
          ? "Your order was already placed successfully."
          : "Your order has been placed successfully.",

        replayed: result.replayed,

        order: formatPlacedOrder(
          result.order
        ),
      });
  } catch (error) {
    return handleOrderPlacementError(
      res,
      error
    );
  }
}
