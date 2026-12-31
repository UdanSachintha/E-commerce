import Product from "../../catalog/models/Product.js";
import StockMovement from "../models/StockMovement.js";

import {
  shippingError,
} from "../../shipping/utils/shippingUtils.js";

import {
  groupOrderItems,
} from "../../orders/utils/orderPlacementUtils.js";

import {
  queueStockChanged,
} from "../../notifications/services/notificationEventService.js";

function requireTransaction(session) {
  if (!session || !session.inTransaction()) {
    throw new Error(
      "Inventory operation requires an active transaction."
    );
  }
}

async function createStockMovement({
  productId,
  type,
  quantity,
  previousStock,
  newStock,
  order,
  actorId,
  session,
}) {
  requireTransaction(session);

  const movementKey =
    `${order._id}:${productId}:${type}`;

  const movements =
    await StockMovement.create(
      [
        {
          product: productId,
          type:
            type === "order-deduction"
              ? "decrease"
              : "increase",
          quantity,
          previousStock,
          newStock,
          reason:
            type === "order-deduction"
              ? "Customer order placed"
              : "Order cancelled",
          performedBy: actorId,
          order: order._id,
          orderNumber: order.orderNumber,
          movementKey,
        },
      ],
      { session }
    );

  return movements[0];
}

export async function deductOrderInventory({
  order,
  actorId,
  session,
}) {
  requireTransaction(session);

  if (order.inventory?.deducted) {
    throw shippingError(
      409,
      "INVENTORY_ALREADY_DEDUCTED",
      "Inventory has already been deducted."
    );
  }

  const products = groupOrderItems(order.items);

  for (const item of products) {
    const previousProduct =
      await Product.findOneAndUpdate(
        {
          _id: item.productId,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        {
          $inc: {
            stock: -item.quantity,
            __v: 1,
          },
        },
        {
          session,
          returnDocument: "before",
        }
      );

    if (!previousProduct) {
      throw shippingError(
        409,
        "INSUFFICIENT_STOCK",
        "A product is unavailable or has insufficient stock."
      );
    }

    const newStock =
      previousProduct.stock - item.quantity;

    const movement =
      await createStockMovement({
        productId: item.productId,
        type: "order-deduction",
        quantity: item.quantity,
        previousStock: previousProduct.stock,
        newStock,
        order,
        actorId,
        session,
      });

    await queueStockChanged({
      product: {
        _id: previousProduct._id,
        name: previousProduct.name,
        sku: previousProduct.sku,
        stock: newStock,
        lowStockThreshold:
          previousProduct.lowStockThreshold,
      },
      previousStock: previousProduct.stock,
      previousThreshold:
        previousProduct.lowStockThreshold,
      movementId: movement._id,
      session,
    });
  }

  order.inventory.deducted = true;
  order.inventory.deductedAt = new Date();
  order.inventory.restored = false;
  order.inventory.restoredAt = null;
}

export async function restoreOrderInventory({
  order,
  actorId,
  session,
}) {
  requireTransaction(session);

  if (!order.inventory?.deducted) {
    return false;
  }

  if (order.inventory.restored) {
    return false;
  }

  const products = groupOrderItems(order.items);

  for (const item of products) {
    const previousProduct =
      await Product.findOneAndUpdate(
        { _id: item.productId },
        {
          $inc: {
            stock: item.quantity,
            __v: 1,
          },
        },
        {
          session,
          returnDocument: "before",
        }
      );

    if (!previousProduct) {
      throw shippingError(
        409,
        "PRODUCT_RESTORATION_FAILED",
        "An ordered product no longer exists."
      );
    }

    const newStock =
      previousProduct.stock + item.quantity;

    const movement =
      await createStockMovement({
        productId: item.productId,
        type: "order-restoration",
        quantity: item.quantity,
        previousStock: previousProduct.stock,
        newStock,
        order,
        actorId,
        session,
      });

    await queueStockChanged({
      product: {
        _id: previousProduct._id,
        name: previousProduct.name,
        sku: previousProduct.sku,
        stock: newStock,
        lowStockThreshold:
          previousProduct.lowStockThreshold,
      },
      previousStock: previousProduct.stock,
      previousThreshold:
        previousProduct.lowStockThreshold,
      movementId: movement._id,
      session,
    });
  }

  order.inventory.restored = true;
  order.inventory.restoredAt = new Date();

  return true;
}
