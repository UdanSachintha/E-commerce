import mongoose from "mongoose";

import Order from "../models/Order.js";

import {
  shippingError,
} from "../../shipping/utils/shippingUtils.js";

import {
  validateOrderTransition,
} from "../utils/orderPlacementUtils.js";

import {
  restoreOrderInventory,
} from "../../inventory/utils/inventoryTransaction.js";

import {
  queueOrderStatusChanged,
  queueOrderCancelled,
} from "../../notifications/services/notificationEventService.js";
const STATUS_DATE_FIELDS = {
  confirmed: "confirmedAt",

  processing: "processingAt",

  shipped: "shippedAt",

  delivered: "deliveredAt",

  cancelled: "cancelledAt",
};
// EXECUTE ORDER STATUS UPDATE

export async function executeOrderStatusUpdate({
  orderId,
  nextStatus,
  reason,
  trackingNumber,
  actorId,
}) {
  const session =
    await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        const order = await Order.findById(
          orderId
        ).session(session);

        if (!order) {
          throw shippingError(
            404,
            "ORDER_NOT_FOUND",
            "Order not found."
          );
        }

        const changed =
          validateOrderTransition(
            order.orderStatus,

            nextStatus
          );

        // IDEMPOTENT STATUS UPDATE

        if (!changed) {
          return {
            order,

            changed: false,

            stockRestored: false,
          };
        }

        const previousStatus =
          order.orderStatus;

        let stockRestored = false;

        // CANCELLATION

        if (nextStatus === "cancelled") {
          if (
            order.payment.status === "paid" ||
            order.payment.amountPaid > 0
          ) {
            throw shippingError(
              409,
              "REFUND_REQUIRED",
              "This order has received payment and requires a refund workflow."
            );
          }

          stockRestored =
            await restoreOrderInventory({
              order,

              actorId,

              session,
            });

          order.cancellationReason =
            reason;
        }

        // CONFIRMATION
        // DO NOT DEDUCT STOCK AGAIN

        if (nextStatus === "confirmed") {
          if (
            !order.inventory?.deducted ||
            order.inventory?.restored
          ) {
            throw shippingError(
              409,
              "INVENTORY_NOT_ALLOCATED",
              "This order requires inventory reconciliation before confirmation."
            );
          }
        }

        // UPDATE STATUS

        if (nextStatus === "shipped" && trackingNumber) {
          order.shipping.trackingNumber = trackingNumber;
        }
        order.transitionStatus(nextStatus, {
          actor: "admin",
          changedBy: actorId,
          note: reason,
        });

        const dateField =
          STATUS_DATE_FIELDS[nextStatus];

        if (dateField) {
          order[dateField] =
            new Date();
        }

        // SAVE ORDER

        await order.save({
          session,
        });

        if (
          previousStatus !==
          order.orderStatus
        ) {
          if (
            order.orderStatus === "cancelled"
          ) {
            await queueOrderCancelled(
              order,
              "admin",
              session
            );
          } else {
            await queueOrderStatusChanged(
              order,
              previousStatus,
              session
            );
          }
        }

        return {
          order,

          changed: true,

          stockRestored,
        };
      },

      {
        readPreference: "primary",

        readConcern: {
          level: "snapshot",
        },

        writeConcern: {
          w: "majority",
        },
      }
    );
  } finally {
    await session.endSession();
  }
}
