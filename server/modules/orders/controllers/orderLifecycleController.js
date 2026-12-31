import { formatPlacedOrder } from "../utils/orderPlacementUtils.js";
import mongoose from "mongoose";
import { executeOrderStatusUpdate } from "../services/orderLifecycleService.js";

const VALID_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];
// VALIDATE ADMIN ORDER UPDATE

export function validateOrderStatusUpdate(
  req,
  res,
  next
) {
  const errors = [];

  if (
    !mongoose.isObjectIdOrHexString(
      req.params.id
    )
  ) {
    errors.push({
      field: "id",

      message: "Invalid order ID.",
    });
  }

  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return res.status(400).json({
      success: false,

      code: "VALIDATION_ERROR",

      message: "Invalid request body.",
    });
  }

  const allowedFields = [
    "status",
    "reason",
    "trackingNumber",
  ];

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push({
        field,

        message: "Unsupported field.",
      });
    }
  }

  const {
    status,
    reason,
    trackingNumber,
  } = body;

  if (trackingNumber !== undefined && (
    status !== "shipped" || typeof trackingNumber !== "string" ||
    !trackingNumber.trim() || trackingNumber.length > 100
  )) {
    errors.push({ field: "trackingNumber", message: "Invalid tracking number." });
  }

  if (!VALID_STATUSES.includes(status)) {
    errors.push({
      field: "status",

      message: "Invalid order status.",
    });
  }

  if (
    reason !== undefined &&
    (
      typeof reason !== "string" ||
      reason.length > 500
    )
  ) {
    errors.push({
      field: "reason",

      message:
        "Cancellation reason must not exceed 500 characters.",
    });
  }

  if (
    status === "cancelled" &&
    (
      typeof reason !== "string" ||
      !reason.trim()
    )
  ) {
    errors.push({
      field: "reason",

      message:
        "A cancellation reason is required.",
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,

      code: "VALIDATION_ERROR",

      message: "Invalid order update.",

      errors,
    });
  }

  req.validatedOrderUpdate = {
    status,
    trackingNumber: trackingNumber?.trim(),

    reason:
      typeof reason === "string"
        ? reason.trim()
        : "",
  };

  next();
}
// UPDATE ADMIN ORDER STATUS

export async function updateOrderStatus(
  req,
  res
) {
  try {
    const {
      status,
      reason,
      trackingNumber,
    } = req.validatedOrderUpdate;

    const result =
      await executeOrderStatusUpdate({
        orderId: req.params.id,

        nextStatus: status,
        trackingNumber,

        reason,

        actorId: req.user._id,
      });

    return res.status(200).json({
      success: true,

      message: result.changed
        ? "Order status updated successfully."
        : "Order already has the requested status.",

      changed: result.changed,

      stockRestored: result.stockRestored,

      order: formatPlacedOrder(
        result.order
      ),
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        success: false,

        code: error.code,

        message: error.message,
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

        code: "ORDER_UPDATE_CONFLICT",

        message:
          "The order was modified by another request.",
      });
    }

    console.error(
      "Order status update failed:",
      error
    );

    return res.status(500).json({
      success: false,

      code: "ORDER_UPDATE_FAILED",

      message:
        "Unable to update the order status.",
    });
  }
}
