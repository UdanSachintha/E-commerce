import { randomUUID } from "node:crypto";

import NotificationEvent, {
  NOTIFICATION_EVENT_TYPES,
} from "../models/NotificationEvent.js";

import * as notificationService
  from "./notificationService.js";

const MAX_ATTEMPTS = 10;

const LOCK_DURATION = 120_000;

const POLLING_INTERVAL = 5_000;

const COMPLETED_RETENTION =
  180 * 24 * 60 * 60 * 1000;

let workerTimer = null;
let workerRunning = false;

function requireId(value, name) {
  if (!value) {
    throw new Error(`${name} is required.`);
  }

  return String(value);
}

function requireSession(session) {
  if (!session?.inTransaction()) {
    throw new Error(
      "An active MongoDB transaction is required."
    );
  }
}

function getRetryDelay(attempts) {
  return Math.min(
    5000 * 2 ** Math.max(attempts - 1, 0),
    60 * 60 * 1000
  );
}

// Store an event inside the business transaction.

export async function enqueueNotificationEvent({
  eventId,
  type,
  payload,
  session,
}) {
  requireSession(session);

  if (
    typeof eventId !== "string" ||
    !eventId.trim() ||
    eventId.length > 250
  ) {
    throw new Error("Invalid notification event ID.");
  }

  if (!NOTIFICATION_EVENT_TYPES.includes(type)) {
    throw new Error(
      `Unsupported notification event: ${type}`
    );
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    throw new Error("Invalid event payload.");
  }

  return NotificationEvent.updateOne(
    { eventId },

    {
      $setOnInsert: {
        eventId,
        type,
        payload,
        status: "pending",
        attempts: 0,
        nextAttemptAt: new Date(),
      },
    },

    {
      upsert: true,
      session,
      runValidators: true,
    }
  );
}

// Order placement.

export function queueOrderPlaced(order, session) {
  const orderId = requireId(order._id, "Order ID");

  return enqueueNotificationEvent({
    eventId: `order:${orderId}:placed`,

    type: "order.placed",

    payload: {
      orderId,
      orderNumber: order.orderNumber,
      customerId: requireId(
        order.customer,
        "Customer ID"
      ),
      totalAmount: order.totals.grandTotal,
      currency: order.currency || "LKR",
    },

    session,
  });
}

// Order status updates.

export function queueOrderStatusChanged(
  order,
  previousStatus,
  session
) {
  if (previousStatus === order.orderStatus) {
    return null;
  }

  const orderId = requireId(order._id, "Order ID");

  const history = order.statusHistory || [];

  const latestHistory = history.at(-1);

  const transitionId = requireId(
    latestHistory?._id ||
      `${history.length}:${order.orderStatus}`,
    "Status transition ID"
  );

  return enqueueNotificationEvent({
    eventId:
      `order:${orderId}:status:${transitionId}`,

    type: "order.status-changed",

    payload: {
      orderId,
      orderNumber: order.orderNumber,
      customerId: String(order.customer),
      previousStatus,
      status: order.orderStatus,
    },

    session,
  });
}

// Customer or administrator cancellation.

export function queueOrderCancelled(
  order,
  actor,
  session
) {
  const orderId = requireId(order._id, "Order ID");

  return enqueueNotificationEvent({
    eventId: `order:${orderId}:cancelled`,

    type: "order.cancelled",

    payload: {
      orderId,
      orderNumber: order.orderNumber,
      customerId: String(order.customer),
      actor,
    },

    session,
  });
}

// COD payment received.

export function queuePaymentReceived(order, session) {
  if (order.payment.status !== "paid") {
    throw new Error(
      "Payment must be paid before notification."
    );
  }

  const orderId = requireId(order._id, "Order ID");

  return enqueueNotificationEvent({
    eventId: `order:${orderId}:payment-received`,

    type: "order.payment-received",

    payload: {
      orderId,
      orderNumber: order.orderNumber,
      customerId: String(order.customer),
      paymentMethod: order.payment.method,
      amount: order.payment.amountPaid,
      currency: order.currency || "LKR",
    },

    session,
  });
}

// Review creation or resubmission.

export function queueReviewSubmitted(
  review,
  product,
  session
) {
  const reviewId = requireId(review._id, "Review ID");

  const revision = requireId(
    review.updatedAt?.toISOString() ||
      review.createdAt?.toISOString(),
    "Review revision"
  );

  return enqueueNotificationEvent({
    eventId:
      `review:${reviewId}:submitted:${revision}`,

    type: "review.submitted",

    payload: {
      reviewId,
      productId: String(product._id),
      productName: product.name,
      productSlug: product.slug,
      customerId: requireId(
        review.customer,
        "Customer ID"
      ),
      rating: review.rating,
    },

    session,
  });
}

// Review approval or rejection.

export function queueReviewModerated(
  review,
  product,
  previousStatus,
  session
) {
  if (previousStatus === review.status) {
    return null;
  }

  if (
    !["approved", "rejected"].includes(
      review.status
    )
  ) {
    return null;
  }

  const reviewId = requireId(review._id, "Review ID");

  const revision = requireId(
    review.updatedAt?.toISOString(),
    "Moderation revision"
  );

  return enqueueNotificationEvent({
    eventId:
      `review:${reviewId}:${review.status}:${revision}`,

    type: "review.moderated",

    payload: {
      reviewId,
      productId: String(product._id),
      productName: product.name,
      productSlug: product.slug,
      customerId: requireId(
        review.customer,
        "Customer ID"
      ),
      status: review.status,
      rejectionReason:
        review.rejectionReason || "",
    },

    session,
  });
}

// Inventory stock status.

export function getStockLevel(stock, threshold) {
  if (stock === 0) {
    return "out-of-stock";
  }

  if (stock <= threshold) {
    return "low-stock";
  }

  return "in-stock";
}

export function queueStockChanged({
  product,
  previousStock,
  previousThreshold = product.lowStockThreshold,
  movementId,
  session,
}) {
  const previousLevel = getStockLevel(
    previousStock,
    previousThreshold
  );

  const currentLevel = getStockLevel(
    product.stock,
    product.lowStockThreshold
  );

  // Do not notify on every stock deduction.

  if (
    previousLevel === currentLevel ||
    currentLevel === "in-stock"
  ) {
    return null;
  }

  const productId = requireId(
    product._id,
    "Product ID"
  );

  return enqueueNotificationEvent({
    eventId:
      `stock:${productId}:${requireId(
        movementId,
        "Stock movement ID"
      )}:${currentLevel}`,

    type: "inventory.stock-changed",

    payload: {
      productId,
      productName: product.name,
      sku: product.sku,
      previousStock,
      stock: product.stock,
      lowStockThreshold:
        product.lowStockThreshold,
      previousLevel,
      currentLevel,
    },

    session,
  });
}

// Customer registration.

export function queueCustomerRegistered(
  customer,
  session
) {
  if (customer.role !== "customer") {
    return null;
  }

  const customerId = requireId(
    customer._id,
    "Customer ID"
  );

  return enqueueNotificationEvent({
    eventId:
      `customer:${customerId}:registered`,

    type: "customer.registered",

    payload: {
      customerId,
      fullName: customer.fullName,
    },

    session,
  });
}

// Dispatch committed events through the
// existing Stage 14.1 notification service.

export async function dispatchNotificationEvent(
  event,
  session
) {
  const payload = {
    ...event.payload,
    eventId: event.eventId,
    eventKey: event.eventId,
    session,
  };

  switch (event.type) {
    case "order.placed":
      return notificationService
        .notifyOrderPlaced(payload);

    case "order.status-changed":
      return notificationService
        .notifyOrderStatusChanged(payload);

    case "order.cancelled":
      return notificationService
        .notifyOrderStatusChanged({
          ...payload,
          status: "cancelled",
        });

    case "order.payment-received":
      return notificationService
        .notifyPaymentReceived(payload);

    case "review.submitted":
      return notificationService
        .notifyReviewSubmitted(payload);

    case "review.moderated":
      return notificationService
        .notifyReviewModerated(payload);

    case "inventory.stock-changed":
      return notificationService
        .notifyStockChanged(payload);

    case "customer.registered":
      return notificationService
        .notifyCustomerRegistered(payload);

    default:
      throw new Error(
        `Unsupported event: ${event.type}`
      );
  }
}

// Claim one available event atomically.

async function claimNextEvent() {
  const now = new Date();

  return NotificationEvent.findOneAndUpdate(
    {
      attempts: {
        $lt: MAX_ATTEMPTS,
      },

      $or: [
        {
          status: "pending",
          nextAttemptAt: {
            $lte: now,
          },
        },
        {
          status: "processing",
          lockedUntil: {
            $lte: now,
          },
        },
      ],
    },

    {
      $set: {
        status: "processing",
        lockToken: randomUUID(),
        lockedUntil: new Date(
          Date.now() + LOCK_DURATION
        ),
      },

      $inc: {
        attempts: 1,
      },
    },

    {
      returnDocument: "after",
      sort: {
        createdAt: 1,
        _id: 1,
      },
    }
  ).lean();
}

// Process one event.

export async function processNextNotificationEvent({
  dispatch = dispatchNotificationEvent,
} = {}) {
  // Recover exhausted events whose workers crashed.

  await NotificationEvent.updateMany(
    {
      status: "processing",

      attempts: {
        $gte: MAX_ATTEMPTS,
      },

      lockedUntil: {
        $lte: new Date(),
      },
    },

    {
      $set: {
        status: "failed",
        lockToken: null,
        lockedUntil: null,
        lastError:
          "Processing lease expired after retry limit.",
      },
    }
  );

  const event = await claimNextEvent();

  if (!event) {
    return false;
  }

  const ownerFilter = {
    _id: event._id,
    status: "processing",
    lockToken: event.lockToken,
  };

  const session =
    await NotificationEvent.startSession();

  try {
    await session.withTransaction(async () => {
      const ownedEvent =
        await NotificationEvent.findOne(
          ownerFilter
        ).session(session);

      if (!ownedEvent) {
        throw new Error("Event lease lost.");
      }

      await dispatch(event, session);

      const result =
        await NotificationEvent.updateOne(
          ownerFilter,

          {
            $set: {
              status: "completed",
              processedAt: new Date(),
              lockedUntil: null,
              lockToken: null,
              lastError: "",

              expiresAt: new Date(
                Date.now() + COMPLETED_RETENTION
              ),
            },
          },

          { session }
        );

      if (result.matchedCount !== 1) {
        throw new Error("Event lease lost.");
      }
    });

    return true;
  } catch (error) {
    const exhausted =
      event.attempts >= MAX_ATTEMPTS;

    await NotificationEvent.updateOne(
      ownerFilter,

      {
        $set: {
          status:
            exhausted ? "failed" : "pending",

          lastError: String(
            error.message || "Delivery failed"
          ).slice(0, 1000),

          lockedUntil: null,
          lockToken: null,

          nextAttemptAt: new Date(
            Date.now() +
              getRetryDelay(event.attempts)
          ),
        },
      }
    );

    console.error(
      "Notification event failed:",
      event.eventId,
      error.message
    );

    return true;
  } finally {
    await session.endSession();
  }
}

// Background worker.

async function runNotificationWorker() {
  if (workerRunning) {
    return;
  }

  workerRunning = true;

  try {
    for (let index = 0; index < 25; index++) {
      const processed =
        await processNextNotificationEvent();

      if (!processed) {
        break;
      }
    }
  } catch (error) {
    console.error(
      "Notification worker error:",
      error.message
    );
  } finally {
    workerRunning = false;
  }
}

export function startNotificationWorker() {
  if (workerTimer) {
    return;
  }

  workerTimer = setInterval(
    runNotificationWorker,
    POLLING_INTERVAL
  );

  workerTimer.unref?.();

  void runNotificationWorker();

  console.log("Notification worker started.");
}

export async function stopNotificationWorker() {
  if (workerTimer) {
    clearInterval(workerTimer);
    workerTimer = null;
  }

  while (workerRunning) {
    await new Promise(
      (resolve) => setTimeout(resolve, 100)
    );
  }
}