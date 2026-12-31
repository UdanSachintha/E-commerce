
import mongoose from "mongoose";

import Order, {
  ORDER_STATUSES,
} from "../models/Order.js";

import User from "../../auth/models/user.js";
import Product from "../../catalog/models/Product.js";
import StockMovement from "../../inventory/models/StockMovement.js";

import {
  queuePaymentReceived,
} from "../../notifications/services/notificationEventService.js";

import {
  httpError,
  validateId,
  getPagination,
  paginationResult,
  searchRegex,
  validateEnum,
  validateText,
  allowFields,
} from "../../admin/utils/managementUtils.js";

const transitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export async function getOrders(req, res) {
  const { page, limit, skip } =
    getPagination(req.query);

  const filter = {};
  const search = searchRegex(req.query.search);

  if (search) {
    const customers = await User.find({
      role: "customer",
      $or: [
        { fullName: search },
        { email: search },
      ],
    }).select("_id");

    filter.$or = [
      { orderNumber: search },
      {
        customer: {
          $in: customers.map(
            (customer) => customer._id
          ),
        },
      },
    ];
  }

  if (
    req.query.status &&
    req.query.status !== "all"
  ) {
    filter.orderStatus = validateEnum(
      req.query.status,
      ORDER_STATUSES,
      "order status"
    );
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate(
        "customer",
        "fullName email"
      )
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),

    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: paginationResult(
      page,
      limit,
      total
    ),
  });
}

export async function getOrderStats(req, res) {
  const groups = await Order.aggregate([
    {
      $group: {
        _id: "$orderStatus",
        count: { $sum: 1 },
      },
    },
  ]);

  const stats = {
    totalOrders: 0,
    pending: 0,
    confirmed: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  };

  groups.forEach((group) => {
    stats[group._id] = group.count;
    stats.totalOrders += group.count;
  });

  res.json({ success: true, stats });
}

export async function getOrderById(req, res) {
  const order = await Order.findById(
    validateId(req.params.id)
  )
    .populate(
      "customer",
      "fullName email"
    )
    .populate(
      "statusHistory.changedBy",
      "fullName"
    );

  if (!order) {
    throw httpError(404, "Order not found.");
  }

  res.json({ success: true, order });
}

export async function updateOrderStatus(
  req,
  res
) {
  const id = validateId(req.params.id);

  allowFields(req.body, [
    "status",
    "note",
    "trackingNumber",
  ]);

  const status = validateEnum(
    req.body.status,
    ORDER_STATUSES,
    "order status"
  );

  const note = validateText(
    req.body.note ?? "",
    "note",
    500,
    status === "cancelled"
  );

  const trackingNumber = validateText(
    req.body.trackingNumber ?? "",
    "tracking number",
    100
  );

  const session = await mongoose.startSession();

  let result;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(id)
        .session(session);

      if (!order) {
        throw httpError(404, "Order not found.");
      }

      if (
        !transitions[order.status]?.includes(
          status
        )
      ) {
        throw httpError(
          409,
          `Cannot change ${order.status} to ${status}.`
        );
      }

      if (
        status === "shipped" &&
        !trackingNumber &&
        !order.trackingNumber
      ) {
        throw httpError(
          400,
          "Tracking number is required."
        );
      }

      if (
        status === "confirmed" &&
        !order.stockReserved
      ) {
        for (const item of order.items) {
          const product =
            await Product.findById(item.product)
              .session(session);

          if (
            !product ||
            !product.isActive ||
            product.stock < item.quantity
          ) {
            throw httpError(
              409,
              `Insufficient stock for ${item.name}.`
            );
          }

          const previousStock = product.stock;

          product.stock -= item.quantity;

          await product.save({ session });

          await StockMovement.create(
            [
              {
                product: product._id,
                type: "decrease",
                quantity: item.quantity,
                previousStock,
                newStock: product.stock,
                reason:
                  `Order ${order.orderNumber}`,
                performedBy: req.user._id,
              },
            ],
            { session }
          );
        }

        order.stockReserved = true;
      }

      if (status === "cancelled") {
        if (order.paymentStatus === "paid") {
          throw httpError(
            409,
            "Paid orders require refund processing before cancellation."
          );
        }

        order.cancellationReason = note;

        if (order.stockReserved) {
          for (const item of order.items) {
            const product =
              await Product.findById(item.product)
                .session(session);

            if (!product) {
              throw httpError(
                409,
                "An ordered product is missing."
              );
            }

            const previousStock = product.stock;

            product.stock += item.quantity;

            await product.save({ session });

            await StockMovement.create(
              [
                {
                  product: product._id,
                  type: "increase",
                  quantity: item.quantity,
                  previousStock,
                  newStock: product.stock,
                  reason:
                    `Cancelled ${order.orderNumber}`,
                  performedBy: req.user._id,
                },
              ],
              { session }
            );
          }

          order.stockReserved = false;
        }
      }

      if (
        status === "delivered" &&
        order.paymentMethod !==
          "cash-on-delivery" &&
        order.paymentStatus !== "paid"
      ) {
        throw httpError(
          409,
          "Payment must be verified first."
        );
      }

      if (status === "delivered") {
        order.deliveredAt = new Date();
      }

      if (trackingNumber) {
        order.trackingNumber = trackingNumber;
      }

      order.status = status;

      order.statusHistory.push({
        status,
        note,
        changedBy: req.user._id,
      });

      await order.save({ session });

      result = order.toJSON();
    });
  } finally {
    await session.endSession();
  }

  res.json({
    success: true,
    message: "Order status updated successfully.",
    order: result,
  });
}

export async function recordCashPayment(
  req,
  res
) {
  allowFields(req.body, []);

  const session =
    await mongoose.startSession();

  let order;

  try {
    await session.withTransaction(async () => {
      order = await Order.findById(
        validateId(req.params.id)
      ).session(session);

      if (!order) {
        throw httpError(404, "Order not found.");
      }

      const previousPaymentStatus =
        order.payment.status;

      if (
        order.payment.method !== "cash-on-delivery" ||
        order.orderStatus !== "delivered" ||
        previousPaymentStatus !== "pending"
      ) {
        throw httpError(
          409,
          "This order is not eligible for cash payment confirmation."
        );
      }

      order.payment.status = "paid";
      order.payment.amountPaid =
        order.totals.grandTotal;

      order.statusHistory.push({
        status: order.orderStatus,
        note: "Administrator confirmed cash collection.",
        changedBy: req.user._id,
      });

      await order.save({ session });

      await queuePaymentReceived(
        order,
        session
      );
    });
  } finally {
    await session.endSession();
  }

  res.json({
    success: true,
    message: "Cash payment recorded.",
    order,
  });
}
