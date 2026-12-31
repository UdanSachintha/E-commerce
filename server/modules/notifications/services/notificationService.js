import mongoose from "mongoose";

import Notification, {
  NOTIFICATION_TYPES as TYPES,
  NOTIFICATION_CATEGORIES,
} from "../models/Notification.js";

import User from "../../auth/models/user.js";

import NotificationPreferences from
  "../models/NotificationPreferences.js";

export const NOTIFICATION_SORT_OPTIONS = [
  "newest",
  "oldest",
  "unread-first",
];

const NOTIFICATION_SORTS = {
  newest: {
    createdAt: -1,
    _id: -1,
  },

  oldest: {
    createdAt: 1,
    _id: 1,
  },

  "unread-first": {
    isRead: 1,
    createdAt: -1,
    _id: -1,
  },
};

const EVENT_CONFIG = Object.freeze({
  [TYPES.ORDER_PLACED]: {
    category: "order",
    roles: ["customer"],
  },

  [TYPES.ORDER_CONFIRMED]: {
    category: "order",
    roles: ["customer"],
  },

  [TYPES.ORDER_PROCESSING]: {
    category: "order",
    roles: ["customer"],
  },

  [TYPES.ORDER_SHIPPED]: {
    category: "order",
    roles: ["customer"],
  },

  [TYPES.ORDER_DELIVERED]: {
    category: "order",
    roles: ["customer"],
  },

  [TYPES.ORDER_CANCELLED]: {
    category: "order",
    roles: ["customer"],
    priority: "high",
  },

  [TYPES.ORDER_RETURNED]: {
    category: "order",
    roles: ["customer"],
  },

  [TYPES.NEW_ORDER]: {
    category: "order",
    roles: ["admin"],
    preference: "newOrder",
  },

  [TYPES.ORDER_CANCELLATION]: {
    category: "order",
    roles: ["admin"],
    preference: "orderCancellation",
    priority: "high",
  },

  [TYPES.PAYMENT_RECEIVED]: {
    category: "payment",
    roles: ["customer", "admin"],
    preference: "payment",
  },

  [TYPES.REVIEW_SUBMITTED]: {
    category: "review",
    roles: ["customer"],
  },

  [TYPES.REVIEW_APPROVED]: {
    category: "review",
    roles: ["customer"],
  },

  [TYPES.REVIEW_REJECTED]: {
    category: "review",
    roles: ["customer"],
  },

  [TYPES.NEW_REVIEW]: {
    category: "review",
    roles: ["admin"],
    preference: "productReview",
  },

  [TYPES.NEW_CUSTOMER]: {
    category: "customer",
    roles: ["customer", "admin"],
    preference: "customerRegistration",
  },

  [TYPES.LOW_STOCK]: {
    category: "inventory",
    roles: ["admin"],
    preference: "lowStock",
    priority: "high",
  },

  [TYPES.OUT_OF_STOCK]: {
    category: "inventory",
    roles: ["admin"],
    preference: "outOfStock",
    priority: "high",
  },

  [TYPES.SALES_REPORT]: {
    category: "report",
    roles: ["admin"],
    preference: "salesReport",
    priority: "low",
  },
});

function serviceError(
  statusCode,
  message,
  code
) {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.code = code;

  return error;
}

function validateObjectId(value, field) {
  if (
    !/^[a-fA-F0-9]{24}$/.test(
      String(value ?? "")
    )
  ) {
    throw serviceError(
      400,
      `Invalid ${field}.`,
      "INVALID_ID"
    );
  }
}

function getEventConfig(type, role) {
  const config = EVENT_CONFIG[type];

  if (
    !config ||
    !config.roles.includes(role)
  ) {
    throw serviceError(
      400,
      "Invalid notification type for recipient role.",
      "INVALID_NOTIFICATION_TYPE"
    );
  }

  return config;
}

function applySession(query, session) {
  return session
    ? query.session(session)
    : query;
}

function getEntityId(entity) {
  const id = entity?._id ?? entity?.id ?? entity;

  validateObjectId(id, "entity ID");

  return String(id);
}

function validateEventId(eventId) {
  if (
    typeof eventId !== "string" ||
    !eventId.trim() ||
    eventId.length > 100
  ) {
    throw serviceError(
      400,
      "A stable business event ID is required.",
      "INVALID_EVENT_ID"
    );
  }

  return eventId.trim();
}

export async function isNotificationEnabled({
  recipientId,
  recipientRole,
  type,
  session = null,
}) {
  if (recipientRole !== "admin") {
    return true;
  }

  const config = getEventConfig(type, recipientRole);

  if (!config.preference) {
    return true;
  }

  const preferences = await applySession(
    NotificationPreferences.findOne({
      userId: recipientId,
    }).lean(),
    session
  );

  if (!preferences) {
    return true;
  }

  if (!preferences.inAppNotifications) {
    return false;
  }

  const eventPreferences =
    preferences.events ??
    preferences.notificationPreferences;

  const eventPreference =
    eventPreferences?.[config.preference];

  return eventPreference?.inApp !== false;
}

function activeNotificationFilter() {
  return {
    expiresAt: {
      $gt: new Date(),
    },

    deletedAt: null,
  };
}

export async function createNotification({
  recipientId,
  recipientRole,
  type,
  title,
  message,
  reference,
  actionUrl = "",
  priority,
  eventKey,
  eventId,
  session = null,
}) {
  validateObjectId(
    recipientId,
    "recipient ID"
  );

  const config = getEventConfig(
    type,
    recipientRole
  );

  const recipient = await applySession(
    User.findOne({
      _id: recipientId,
      role: recipientRole,
      isActive: true,
    })
      .select("_id role")
      .lean(),
    session
  );

  if (!recipient) {
    return {
      created: false,
      skipped: true,
      reason: "RECIPIENT_UNAVAILABLE",
      notification: null,
    };
  }

  const enabled =
    await isNotificationEnabled({
      recipientId,
      recipientRole,
      type,
      session,
    });

  if (!enabled) {
    return {
      created: false,
      skipped: true,
      reason: "NOTIFICATIONS_DISABLED",
      notification: null,
    };
  }

  const document = new Notification({
    recipient: recipientId,
    recipientRole,
    type,
    category: config.category,
    title,
    message,
    reference,
    actionUrl,
    priority:
      priority ??
      config.priority ??
      "normal",
    eventKey: eventId || eventKey,
  });

  await document.validate();

  const stableEventKey =
    eventId || eventKey;

  if (!stableEventKey) {
    throw serviceError(
      400,
      "A stable notification event key is required.",
      "INVALID_EVENT_KEY"
    );
  }

  const notificationData =
    document.toObject();

  delete notificationData.__v;

  const result =
    await Notification.updateOne(
      {
        recipient: recipientId,
        eventKey: stableEventKey,
      },

      {
        $setOnInsert: {
          ...notificationData,

          recipient: recipientId,
          recipientRole,

          eventKey: stableEventKey,
        },
      },

      {
        upsert: true,
        session,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

  const notification =
    await applySession(
      Notification.findOne({
        recipient: recipientId,
        eventKey: stableEventKey,
      }),
      session
    );

  return {
    created: result.upsertedCount === 1,
    skipped: false,
    duplicate: result.upsertedCount === 0,
    notification: serializeNotification(notification),
  };
}

export async function notifyCustomer({
  customerId,
  ...notification
}) {
  return createNotification({
    ...notification,

    recipientId: customerId,

    recipientRole: "customer",
  });
}

export async function notifyAdmin({
  adminId,
  ...notification
}) {
  return createNotification({
    ...notification,

    recipientId: adminId,

    recipientRole: "admin",
  });
}

export async function notifyAdmins({
  session = null,
  ...notification
}) {
  getEventConfig(
    notification.type,
    "admin"
  );

  const admins = await applySession(
    User.find({
      role: "admin",
      isActive: true,
    })
      .select("_id")
      .lean(),
    session
  );

  const results = [];

  // Sequential execution also supports
  // MongoDB transaction sessions.

  for (const admin of admins) {
    const result = await notifyAdmin({
      ...notification,

      adminId: admin._id,

      session,
    });

    results.push(result);
  }

  return {
    totalRecipients: admins.length,

    created: results.filter(
      (result) => result.created
    ).length,

    duplicates: results.filter(
      (result) => result.duplicate
    ).length,

    skipped: results.filter(
      (result) => result.skipped
    ).length,

    results,
  };
}

export async function notifyOrderPlaced(
  order,
  options = {}
) {
  const normalized =
    order?.orderId
      ? order
      : {
          orderId: getEntityId(order),
          orderNumber: order.orderNumber,
          customerId: getEntityId(order.customer),
          ...options,
        };

  const orderId = getEntityId(normalized.orderId);
  const customerId = getEntityId(normalized.customerId);
  const orderNumber = normalized.orderNumber;
  const session = normalized.session ?? options.session ?? null;
  const eventId = normalized.eventId ?? options.eventId;
  const baseEventKey = eventId || normalized.eventKey || `order:${orderId}:placed`;

  const customerResult =
    await notifyCustomer({
      customerId,

      type: TYPES.ORDER_PLACED,

      title: "Order placed successfully",

      message:
        `Thank you for shopping with VELORA. Your order ${orderNumber} has been received.`,

      reference: {
        model: "Order",
        id: orderId,
      },

      actionUrl: `/orders/${orderId}`,

      eventId: `${baseEventKey}:customer`,
      eventKey: `${baseEventKey}:customer`,

      session,
    });

  const adminResult =
    await notifyAdmins({
      type: TYPES.NEW_ORDER,

      title: "New customer order",

      message:
        `A new customer order ${orderNumber} is awaiting processing.`,

      reference: {
        model: "Order",
        id: orderId,
      },

      actionUrl:
        `/admin/orders?search=${encodeURIComponent(orderNumber)}`,

      eventId: `${baseEventKey}:admin`,
      eventKey: `${baseEventKey}:admin`,

      session,
    });

  return {
    customer: customerResult,
    admins: adminResult,
  };
}

const ORDER_STATUS_NOTIFICATIONS = {
  confirmed: {
    type: TYPES.ORDER_CONFIRMED,
    title: "Your order has been confirmed",

    message: (number) =>
      `Order ${number} has been confirmed.`,
  },

  processing: {
    type: TYPES.ORDER_PROCESSING,
    title: "Your order is being prepared",

    message: (number) =>
      `We are preparing order ${number}.`,
  },

  shipped: {
    type: TYPES.ORDER_SHIPPED,
    title: "Your order has been shipped",

    message: (number) =>
      `Order ${number} is on its way.`,
  },

  delivered: {
    type: TYPES.ORDER_DELIVERED,
    title: "Your order has been delivered",

    message: (number) =>
      `Order ${number} has been delivered. You can now review eligible products.`,
  },

  cancelled: {
    type: TYPES.ORDER_CANCELLED,
    title: "Your order has been cancelled",

    message: (number) =>
      `Order ${number} has been cancelled.`,
  },

  returned: {
    type: TYPES.ORDER_RETURNED,
    title: "Order return completed",

    message: (number) =>
      `Order ${number} has been marked as returned.`,
  },
};

export async function notifyOrderStatusChanged(
  order,
  options = {}
) {
  const normalized =
    order?.orderId
      ? order
      : {
          orderId: getEntityId(order),
          orderNumber: order.orderNumber,
          customerId: getEntityId(order.customer),
          status: order.orderStatus,
          previousStatus: options.previousStatus,
          actor: options.actor,
          ...options,
        };

  const orderId = getEntityId(normalized.orderId);
  const status = normalized.status;
  const previousStatus =
    normalized.previousStatus ?? options.previousStatus;
  const session = normalized.session ?? options.session ?? null;
  const eventId = normalized.eventId ?? options.eventId;
  const baseEventKey =
    eventId || normalized.eventKey ||
    `order:${orderId}:${status}`;
  const orderNumber = normalized.orderNumber;

  if (previousStatus === status) {
    return {
      skipped: true,
      reason: "STATUS_UNCHANGED",
    };
  }

  const config =
    ORDER_STATUS_NOTIFICATIONS[status];

  if (!config) {
    return {
      skipped: true,
      reason: "UNSUPPORTED_STATUS",
    };
  }

  const customerResult =
    await notifyCustomer({
      customerId: getEntityId(normalized.customerId),

      type: config.type,

      title: config.title,

      message: config.message(
        orderNumber
      ),

      reference: {
        model: "Order",
        id: orderId,
      },

      actionUrl: `/orders/${orderId}`,

      eventId: `${baseEventKey}:customer`,
      eventKey: `${baseEventKey}:customer`,

      session,
    });

  let adminResult = null;

  if (
    status === "cancelled" &&
    normalized.actor === "customer"
  ) {
    adminResult =
      await notifyAdmins({
        type: TYPES.ORDER_CANCELLATION,

        title: "Order cancelled",

        message:
          `Order ${orderNumber} has been cancelled.`,

        reference: {
          model: "Order",
          id: orderId,
        },

        actionUrl:
          `/admin/orders?search=${encodeURIComponent(orderNumber)}`,

        eventId: `${baseEventKey}:admin`,
        eventKey: `${baseEventKey}:admin`,

        session,
      });
  }

  return {
    customer: customerResult,
    admins: adminResult,
  };
}
export async function notifyPaymentReceived(
  order,
  options = {}
) {
  const normalized =
    order?.orderId
      ? {
          ...order,
          status: "paid",
          amount: order.amount,
        }
      : {
          orderId: getEntityId(order),
          orderNumber: order.orderNumber,
          customerId: getEntityId(order.customer),
          amount: order.payment?.amountPaid,
          paymentMethod: order.payment?.method,
          status: order.payment?.status,
          ...options,
        };

  const orderId = getEntityId(normalized.orderId);
  const session = normalized.session ?? options.session ?? null;
  const eventId = normalized.eventId ?? options.eventId;
  const baseEventKey =
    eventId || normalized.eventKey ||
    `order:${orderId}:payment-received`;
  const orderNumber = normalized.orderNumber;

  if (
    normalized.status !== "paid" ||
    !(normalized.amount > 0)
  ) {
    return {
      skipped: true,
      reason: "PAYMENT_NOT_RECEIVED",
    };
  }

  const customerResult =
    await notifyCustomer({
      customerId: getEntityId(normalized.customerId),

      type: TYPES.PAYMENT_RECEIVED,

      title: "Payment received",

      message:
        `Payment for order ${orderNumber} has been recorded successfully.`,

      reference: {
        model: "Order",
        id: orderId,
      },

      actionUrl: `/orders/${orderId}`,

      eventId: `${baseEventKey}:customer`,
      eventKey: `${baseEventKey}:customer`,

      session,
    });

  const adminResult =
    await notifyAdmins({
      type: TYPES.PAYMENT_RECEIVED,

      title: "Customer payment received",

      message:
        `Payment has been recorded for order ${orderNumber}.`,

      reference: {
        model: "Order",
        id: orderId,
      },

      actionUrl:
        `/admin/orders?search=${encodeURIComponent(orderNumber)}`,

      eventId: `${baseEventKey}:admin`,
      eventKey: `${baseEventKey}:admin`,

      session,
    });

  return {
    customer: customerResult,
    admins: adminResult,
  };
}

export async function notifyReviewSubmitted(
  review,
  options = {}
) {
  const normalized =
    review?.reviewId
      ? review
      : {
          reviewId: getEntityId(review),
          productId: options.productId,
          productName: options.productName,
          customerId: getEntityId(review.customer),
          rating: review.rating,
          status: review.status,
          ...options,
        };

  const reviewId = getEntityId(normalized.reviewId);
  const session = normalized.session ?? options.session ?? null;
  const eventId = normalized.eventId ?? options.eventId;
  const baseEventKey =
    eventId || normalized.eventKey ||
    `review:${reviewId}:submitted`;
  const stableEventId =
    validateEventId(eventId || baseEventKey);
  const productName =
    normalized.productName || "your purchased product";
  const normalizedStatus =
    normalized.status || "pending";

  if (normalizedStatus !== "pending") {
    return {
      skipped: true,
      reason: "REVIEW_NOT_PENDING",
    };
  }

  const customerResult =
    await notifyCustomer({
      customerId: getEntityId(normalized.customerId),

      type: TYPES.REVIEW_SUBMITTED,

      title: "Review submitted",

      message:
        `Your review for ${productName} has been submitted for moderation.`,

      reference: {
        model: "Review",
        id: reviewId,
      },

      actionUrl: "/account",

      eventId: `${stableEventId}:customer`,
      eventKey: `${stableEventId}:customer`,

      session,
    });

  const adminResult =
    await notifyAdmins({
      type: TYPES.NEW_REVIEW,

      title: "New review awaiting moderation",

      message:
        `A review for ${productName} is awaiting moderation.`,

      reference: {
        model: "Review",
        id: reviewId,
      },

      actionUrl:
        "/admin/reviews?status=pending",

      eventId: `${stableEventId}:admin`,
      eventKey: `${stableEventId}:admin`,

      session,
    });

  return {
    customer: customerResult,
    admins: adminResult,
  };
}

export async function notifyReviewModerated(
  review,
  options = {}
) {
  const normalized =
    review?.reviewId
      ? review
      : {
          reviewId: getEntityId(review),
          productId: options.productId,
          productName: options.productName,
          customerId: getEntityId(review.customer),
          status: review.status,
          previousStatus: options.previousStatus,
          rejectionReason: options.rejectionReason,
          ...options,
        };

  const reviewId = getEntityId(normalized.reviewId);
  const session = normalized.session ?? options.session ?? null;
  const eventId = normalized.eventId ?? options.eventId;
  const baseEventKey =
    eventId || normalized.eventKey ||
    `review:${reviewId}:${normalized.status}`;
  const stableEventId =
    validateEventId(eventId || baseEventKey);
  const productName =
    normalized.productName || "your purchased product";
  const previousStatus =
    normalized.previousStatus ?? options.previousStatus;

  if (
    previousStatus === normalized.status
  ) {
    return {
      skipped: true,
      reason: "STATUS_UNCHANGED",
    };
  }

  if (
    !["approved", "rejected"].includes(
      normalized.status
    )
  ) {
    return {
      skipped: true,
      reason: "UNSUPPORTED_STATUS",
    };
  }

  const approved =
    normalized.status === "approved";

  return notifyCustomer({
    customerId: getEntityId(
      normalized.customerId
    ),

    type: approved
      ? TYPES.REVIEW_APPROVED
      : TYPES.REVIEW_REJECTED,

    title: approved
      ? "Your review has been approved"
      : "Your review was not approved",

    message: approved
      ? `Your review for ${productName} is now visible to other customers.`
      : `Your review for ${productName} was not approved. View your review for more information.`,

    reference: {
      model: "Review",
      id: reviewId,
    },

    actionUrl: "/account",

    eventId: `${stableEventId}:customer`,
    eventKey: `${stableEventId}:customer`,

    session,
  });
}

export async function notifyStockChanged(
  product,
  options = {}
) {
  const normalized =
    product?.productId
      ? product
      : {
          productId: getEntityId(product),
          productName: product.name,
          previousStock: options.previousStock,
          stock: product.stock,
          lowStockThreshold: product.lowStockThreshold,
          currentLevel: options.currentLevel,
          ...options,
        };

  const productId = getEntityId(normalized.productId);
  const session = normalized.session ?? options.session ?? null;
  const eventId = normalized.eventId ?? options.eventId;
  const baseEventKey =
    eventId || normalized.eventKey ||
    `product:${productId}:stock`;
  const stableEventId =
    validateEventId(eventId || baseEventKey);
  const previousStock = normalized.previousStock;
  const stock = normalized.stock;
  const threshold = normalized.lowStockThreshold;
  const productName =
    normalized.productName || "Product";

  if (
    !Number.isInteger(previousStock) ||
    previousStock < 0 ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    !Number.isInteger(threshold) ||
    threshold < 0
  ) {
    throw serviceError(
      400,
      "Invalid stock information.",
      "INVALID_STOCK"
    );
  }

  let type;
  let title;
  let message;

  if (
    stock === 0 &&
    previousStock > 0
  ) {
    type = TYPES.OUT_OF_STOCK;

    title = "Product out of stock";

    message =
      `${productName} is currently out of stock.`;
  } else if (
    stock > 0 &&
    stock <= threshold &&
    previousStock > threshold
  ) {
    type = TYPES.LOW_STOCK;

    title = "Low stock alert";

    message =
      `${productName} has only ${stock} units remaining.`;
  } else {
    return {
      skipped: true,
      reason: "NO_THRESHOLD_CROSSING",
    };
  }

  return notifyAdmins({
    type,
    title,
    message,

    reference: {
      model: "Product",
      id: productId,
    },

    actionUrl:
      `/admin/products/${productId}/edit`,

    eventId: `${stableEventId}:admin`,
    eventKey: `${stableEventId}:admin`,

    session,
  });
}

export async function notifyCustomerRegistered(
  customer,
  options = {}
) {
  const normalized =
    customer?.customerId
      ? customer
      : {
          customerId: getEntityId(customer),
          fullName: customer.fullName,
          role: customer.role,
          ...options,
        };

  const customerId = getEntityId(normalized.customerId);
  const session = normalized.session ?? options.session ?? null;
  const eventId = normalized.eventId ?? options.eventId;
  const baseEventKey =
    eventId || normalized.eventKey ||
    `customer:${customerId}:registered`;

  if (
    normalized.role &&
    normalized.role !== "customer"
  ) {
    return {
      skipped: true,
      reason: "NOT_A_CUSTOMER",
    };
  }

  const customerResult =
    await notifyCustomer({
      customerId,

      type: TYPES.NEW_CUSTOMER,

      title: "Welcome to VELORA",

      message:
        `Welcome to VELORA, ${normalized.fullName}.`,

      reference: {
        model: "User",
        id: customerId,
      },

      actionUrl: "/account",

      eventId: `${baseEventKey}:customer`,
      eventKey: `${baseEventKey}:customer`,

      session,
    });

  const adminResult =
    await notifyAdmins({
      type: TYPES.NEW_CUSTOMER,

      title: "New customer registered",

      message:
        `${normalized.fullName} has registered with VELORA.`,

      reference: {
        model: "User",
        id: customerId,
      },

      actionUrl: "/admin/customers",

      eventId: `${baseEventKey}:admin`,
      eventKey: `${baseEventKey}:admin`,

      session,
    });

  return {
    customer: customerResult,
    admins: adminResult,
  };
}

export async function notifySalesReport({
  reportKey,
  reportLabel,
  session = null,
}) {
  const stableReportKey =
    validateEventId(reportKey);

  return notifyAdmins({
    type: TYPES.SALES_REPORT,

    title: "Sales report available",

    message:
      `Your ${reportLabel} sales report is available.`,

    reference: {
      model: "SalesReport",
      id: null,
    },

    actionUrl: "/admin/analytics",

    eventKey:
      `sales-report:${stableReportKey}`,

    session,
  });
}

function getOwnerFilter({
  recipientId,
  recipientRole,
}) {
  validateObjectId(
    recipientId,
    "recipient ID"
  );

  if (
    !["customer", "admin"].includes(
      recipientRole
    )
  ) {
    throw serviceError(
      400,
      "Invalid recipient role.",
      "INVALID_RECIPIENT_ROLE"
    );
  }

  return {
    recipient: recipientId,
    recipientRole,

    ...activeNotificationFilter(),
  };
}

export function serializeNotification(
  notification
) {
  return {
    _id: String(notification._id),

    type: notification.type,

    category: notification.category,

    title: notification.title,

    message: notification.message,

    priority: notification.priority,

    reference: {
      model:
        notification.reference?.model,

      id: notification.reference?.id
        ? String(notification.reference.id)
        : null,
    },

    actionUrl: notification.actionUrl,

    isRead: notification.isRead,

    readAt: notification.readAt,

    createdAt: notification.createdAt,

    updatedAt: notification.updatedAt,
  };
}

export async function getNotifications({
  recipientId,
  recipientRole,
  page = 1,
  limit = 20,
  readStatus = "all",
  category = "all",
  sort = "newest",
}) {
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    page > 10000 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw serviceError(
      400,
      "Invalid pagination parameters.",
      "INVALID_PAGINATION"
    );
  }

  if (
    !["all", "read", "unread"].includes(
      readStatus
    )
  ) {
    throw serviceError(
      400,
      "Invalid notification read status.",
      "INVALID_READ_STATUS"
    );
  }

  if (
    !["all", ...NOTIFICATION_CATEGORIES].includes(
      category
    )
  ) {
    throw serviceError(
      400,
      "Invalid notification category.",
      "INVALID_CATEGORY"
    );
  }

  if (
    !NOTIFICATION_SORT_OPTIONS.includes(sort)
  ) {
    throw serviceError(
      400,
      "Invalid notification sorting option.",
      "INVALID_SORT"
    );
  }

  const ownerFilter = getOwnerFilter({
    recipientId,
    recipientRole,
  });

  const filter = {
    ...ownerFilter,
  };

  if (readStatus !== "all") {
    filter.isRead =
      readStatus === "read";
  }

  if (category !== "all") {
    filter.category = category;
  }

  const [
    notifications,
    total,
    unreadCount,
  ] = await Promise.all([
      Notification.find(filter)
        .sort(NOTIFICATION_SORTS[sort])
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Notification.countDocuments(filter),

      Notification.countDocuments({
        ...ownerFilter,
        isRead: false,
      }),
  ]);

  const totalPages = Math.ceil(
    total / limit
  );

  return {
    notifications: notifications.map(
      serializeNotification
    ),

    unreadCount,

    pagination: {
      page,
      limit,
      total,
      totalPages,

      hasNextPage:
        page < totalPages,

      hasPreviousPage:
        page > 1,
    },

    filters: {
      readStatus,
      category,
      sort,
    },
  };
}

export async function getUnreadCount({
  recipientId,
  recipientRole,
}) {
  const filter = getOwnerFilter({
    recipientId,
    recipientRole,
  });

  return Notification.countDocuments({
    ...filter,
    isRead: false,
  });
}

export async function markNotificationAsRead({
  notificationId,
  recipientId,
  recipientRole,
}) {
  validateObjectId(
    notificationId,
    "notification ID"
  );

  const filter = {
    ...getOwnerFilter({
      recipientId,
      recipientRole,
    }),

    _id: notificationId,
  };

  const notification =
    await Notification.findOneAndUpdate(
      filter,

      [
        {
          $set: {
            readAt: {
              $cond: [
                "$isRead",
                "$readAt",
                "$$NOW",
              ],
            },

            isRead: true,
          },
        },
      ],

      {
        updatePipeline: true,
        returnDocument: "after",
      }
    );

  if (!notification) {
    throw serviceError(
      404,
      "Notification not found.",
      "NOTIFICATION_NOT_FOUND"
    );
  }

  return serializeNotification(
    notification
  );
}

export async function markNotificationAsUnread({
  notificationId,
  recipientId,
  recipientRole,
}) {
  validateObjectId(
    notificationId,
    "notification ID"
  );

  const notification =
    await Notification.findOneAndUpdate(
      {
        ...getOwnerFilter({
          recipientId,
          recipientRole,
        }),

        _id: notificationId,
      },

      {
        $set: {
          isRead: false,
          readAt: null,
        },
      },

      {
        returnDocument: "after",
        runValidators: true,
      }
    );

  if (!notification) {
    throw serviceError(
      404,
      "Notification not found.",
      "NOTIFICATION_NOT_FOUND"
    );
  }

  return serializeNotification(
    notification
  );
}

export async function markAllNotificationsAsRead({
  recipientId,
  recipientRole,
}) {
  const result =
    await Notification.updateMany(
      {
        ...getOwnerFilter({
          recipientId,
          recipientRole,
        }),

        isRead: false,
      },

      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      }
    );

  return {
    modifiedCount:
      result.modifiedCount,
  };
}

export async function getNotificationById({
  notificationId,
  recipientId,
  recipientRole,
}) {
  validateObjectId(
    notificationId,
    "notification ID"
  );

  const notification =
    await Notification.findOne({
      ...getOwnerFilter({
        recipientId,
        recipientRole,
      }),

      _id: notificationId,
    }).lean();

  if (!notification) {
    throw serviceError(
      404,
      "Notification not found.",
      "NOTIFICATION_NOT_FOUND"
    );
  }

  return serializeNotification(
    notification
  );
}

export async function deleteNotification({
  notificationId,
  recipientId,
  recipientRole,
}) {
  validateObjectId(
    notificationId,
    "notification ID"
  );

  const result =
    await Notification.updateOne(
      {
        ...getOwnerFilter({
          recipientId,
          recipientRole,
        }),

        _id: notificationId,
      },

      {
        $set: {
          deletedAt: new Date(),
        },
      }
    );

  if (result.matchedCount === 0) {
    throw serviceError(
      404,
      "Notification not found.",
      "NOTIFICATION_NOT_FOUND"
    );
  }

  return {
    notificationId: String(
      notificationId
    ),

    deleted: true,
  };
}
