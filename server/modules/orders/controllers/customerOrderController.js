import Order from "../models/Order.js";

import {
  CUSTOMER_ORDER_STATUSES,
} from "../middleware/customerOrderValidation.js";

import {
  getOrderReviewEligibility,
} from "../../reviews/services/reviewService.js";

const ORDER_SELECT = [
  "_id",
  "orderNumber",
  "customerSnapshot",
  "items",
  "deliveryAddress",
  "shipping",
  "totals",
  "payment",
  "orderStatus",
  "statusHistory",
  "currency",
  "customerNote",
  "cancellationReason",
  "cancelledAt",
  "returnedAt",
  "createdAt",
  "updatedAt",
].join(" ");

const SORT_OPTIONS = {
  newest: {
    createdAt: -1,
    _id: -1,
  },

  oldest: {
    createdAt: 1,
    _id: 1,
  },

  "amount-high": {
    "totals.grandTotal": -1,
    _id: -1,
  },

  "amount-low": {
    "totals.grandTotal": 1,
    _id: 1,
  },
};

// Prevent user input from being interpreted
// as a regular expression.

function escapeRegex(value) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}

// Prevent customer-specific data from
// being stored in shared HTTP caches.

function setPrivateHeaders(res) {
  res.set(
    "Cache-Control",
    "private, no-store"
  );

  res.vary("Cookie");
}

// Format historical order items

function formatOrderItem(item) {
  const productId =
    item.productId ?? item.product;

  return {
    _id: item._id
      ? String(item._id)
      : null,

    productId: productId
      ? String(productId)
      : null,

    name: item.name,

    slug: item.slug || "",

    sku: item.sku || "",

    image: item.image || "",

    categoryName:
      item.categoryName || "",

    price: item.price,

    salePrice:
      item.salePrice ?? null,

    unitPrice: item.unitPrice,

    quantity: item.quantity,

    originalSubtotal:
      item.originalSubtotal,

    discount: item.discount ?? 0,

    subtotal: item.subtotal,
  };
}

// Format delivery address snapshot

function formatDeliveryAddress(address) {
  if (!address) {
    return null;
  }

  return {
    fullName: address.fullName,

    phone: address.phone,

    alternativePhone:
      address.alternativePhone || "",

    addressLine1:
      address.addressLine1,

    addressLine2:
      address.addressLine2 || "",

    city: address.city,

    district: address.district,

    province: address.province,

    postalCode: address.postalCode,

    country: address.country,

    deliveryInstructions:
      address.deliveryInstructions || "",
  };
}

// Format shipping information

function formatShipping(order) {
  const shipping = order.shipping || {};

  const charge =
    shipping.charge ??
    shipping.deliveryCharge ??
    order.totals?.shippingCharge ??
    0;

  return {
    method:
      shipping.method || "standard",

    charge,

    deliveryCharge: charge,

    estimatedDeliveryDays:
      shipping.estimatedDeliveryDays ?? null,

    estimatedDeliveryDate:
      shipping.estimatedDeliveryDate ?? null,

    carrier:
      shipping.carrier || "",

    trackingNumber:
      shipping.trackingNumber || "",

    shippedAt:
      shipping.shippedAt ?? null,

    deliveredAt:
      shipping.deliveredAt ?? null,
  };
}

// Format payment information

function formatPayment(order) {
  const payment = order.payment || {};

  const grandTotal =
    order.totals?.grandTotal ?? 0;

  const amountPaid =
    payment.amountPaid ?? 0;

  const refundedAmount =
    payment.refundedAmount ?? 0;

  const isClosed = [
    "cancelled",
    "returned",
  ].includes(order.orderStatus);

  const amountDue =
    isClosed ||
    payment.status === "paid" ||
    payment.status === "refunded"
      ? 0
      : Math.max(
          0,
          Math.round(
            (grandTotal - amountPaid) * 100
          ) / 100
        );

  return {
    method: payment.method,

    status: payment.status,

    amountPaid,

    refundedAmount,

    amountDue,

    paidAt:
      payment.paidAt ?? null,

    refundedAt:
      payment.refundedAt ?? null,
  };
}

// Format order totals

function formatTotals(totals = {}) {
  return {
    originalSubtotal:
      totals.originalSubtotal ?? 0,

    productDiscount:
      totals.productDiscount ?? 0,

    subtotal:
      totals.subtotal ?? 0,

    couponDiscount:
      totals.couponDiscount ?? 0,

    totalDiscount:
      totals.totalDiscount ?? 0,

    shippingCharge:
      totals.shippingCharge ?? 0,

    tax: totals.tax ?? 0,

    grandTotal:
      totals.grandTotal ?? 0,

    totalItems:
      totals.totalItems ?? 0,

    totalQuantity:
      totals.totalQuantity ?? 0,
  };
}

// Common customer-facing order response

function formatCustomerOrder(
  order,
  includeDetails = false
) {
  const result = {
    _id: String(order._id),

    orderNumber: order.orderNumber,

    orderStatus: order.orderStatus,

    currency: order.currency || "LKR",

    items: (order.items || []).map(
      formatOrderItem
    ),

    totals: formatTotals(order.totals),

    shipping: formatShipping(order),

    payment: formatPayment(order),

    createdAt: order.createdAt,

    updatedAt: order.updatedAt,

    cancelledAt:
      order.cancelledAt ?? null,

    returnedAt:
      order.returnedAt ?? null,
  };

  if (includeDetails) {
    result.customerSnapshot =
      order.customerSnapshot
        ? {
            fullName:
              order.customerSnapshot.fullName,

            email:
              order.customerSnapshot.email,

            phone:
              order.customerSnapshot.phone,
          }
        : null;

    result.deliveryAddress =
      formatDeliveryAddress(
        order.deliveryAddress
      );

    result.statusHistory = (
      order.statusHistory || []
    ).map((entry) => ({
      status: entry.status,

      changedAt: entry.changedAt,
    }));

    result.customerNote =
      order.customerNote || "";
  }

  return result;
}

// Create customer-specific MongoDB filters

function buildOrderFilter(
  customerId,
  query
) {
  const filter = {
    customer: customerId,
  };

  if (query.status !== "all") {
    filter.orderStatus = query.status;
  }

  if (query.paymentStatus !== "all") {
    filter["payment.status"] =
      query.paymentStatus;
  }

  if (query.search) {
    const searchPattern = new RegExp(
      escapeRegex(query.search),
      "i"
    );

    filter.$or = [
      {
        orderNumber: searchPattern,
      },
      {
        "items.name": searchPattern,
      },
      {
        "items.sku": searchPattern,
      },
    ];
  }

  return filter;
}

// GET /api/orders
// Retrieve authenticated customer's orders

export async function getCustomerOrders(
  req,
  res,
  next
) {
  try {
    setPrivateHeaders(res);

    const query = req.validatedOrderQuery;

    const {
      page,
      limit,
      sort,
    } = query;

    const filter = buildOrderFilter(
      req.user._id,
      query
    );

    const skip = (page - 1) * limit;

    const [orders, total] =
      await Promise.all([
        Order.find(filter)
          .select(ORDER_SELECT)
          .sort(SORT_OPTIONS[sort])
          .skip(skip)
          .limit(limit)
          .lean(),

        Order.countDocuments(filter),
      ]);

    const totalPages = Math.ceil(
      total / limit
    );

    return res.status(200).json({
      success: true,

      orders: orders.map((order) =>
        formatCustomerOrder(order)
      ),

      pagination: {
        page,

        limit,

        total,

        totalPages,

        hasNextPage:
          page < totalPages,

        hasPreviousPage:
          totalPages > 0 && page > 1,
      },

      filters: {
        search: query.search,

        status: query.status,

        paymentStatus:
          query.paymentStatus,

        sort: query.sort,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/orders/summary
// Retrieve customer order statistics

export async function getCustomerOrderSummary(
  req,
  res,
  next
) {
  try {
    setPrivateHeaders(res);

    const [result] = await Order.aggregate([
      {
        $match: {
          customer: req.user._id,
        },
      },

      {
        $facet: {
          statusCounts: [
            {
              $group: {
                _id: "$orderStatus",

                count: {
                  $sum: 1,
                },
              },
            },
          ],

          totals: [
            {
              $group: {
                _id: null,

                totalOrders: {
                  $sum: 1,
                },

                activeOrders: {
                  $sum: {
                    $cond: [
                      {
                        $in: [
                          "$orderStatus",
                          [
                            "pending",
                            "confirmed",
                            "processing",
                            "shipped",
                          ],
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },

                completedOrders: {
                  $sum: {
                    $cond: [
                      {
                        $eq: [
                          "$orderStatus",
                          "delivered",
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },

                totalSpent: {
                  $sum: {
                    $cond: [
                      {
                        $eq: [
                          "$payment.status",
                          "paid",
                        ],
                      },

                      {
                        $max: [
                          0,

                          {
                            $subtract: [
                              {
                                $ifNull: [
                                  "$payment.amountPaid",
                                  "$totals.grandTotal",
                                ],
                              },

                              {
                                $ifNull: [
                                  "$payment.refundedAmount",
                                  0,
                                ],
                              },
                            ],
                          },
                        ],
                      },

                      0,
                    ],
                  },
                },

                pendingPaymentOrders: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          {
                            $eq: [
                              "$payment.status",
                              "pending",
                            ],
                          },

                          {
                            $not: [
                              {
                                $in: [
                                  "$orderStatus",
                                  [
                                    "cancelled",
                                    "returned",
                                  ],
                                ],
                              },
                            ],
                          },
                        ],
                      },

                      1,

                      0,
                    ],
                  },
                },
              },
            },
          ],
        },
      },
    ]);

    const statusCounts =
      Object.fromEntries(
        CUSTOMER_ORDER_STATUSES.map(
          (status) => [status, 0]
        )
      );

    for (const entry of
      result?.statusCounts || []) {
      if (
        Object.hasOwn(
          statusCounts,
          entry._id
        )
      ) {
        statusCounts[entry._id] =
          entry.count;
      }
    }

    const totals =
      result?.totals?.[0] || {};

    return res.status(200).json({
      success: true,

      summary: {
        totalOrders:
          totals.totalOrders ?? 0,

        activeOrders:
          totals.activeOrders ?? 0,

        completedOrders:
          totals.completedOrders ?? 0,

        cancelledOrders:
          statusCounts.cancelled,

        returnedOrders:
          statusCounts.returned,

        pendingPaymentOrders:
          totals.pendingPaymentOrders ?? 0,

        totalSpent:
          Math.round(
            (totals.totalSpent ?? 0) * 100
          ) / 100,

        currency: "LKR",

        statusCounts,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/orders/:id
// Existing order details API

export async function getCustomerOrderById(
  req,
  res,
  next
) {
  try {
    setPrivateHeaders(res);

    const order = await Order.findOne({
      _id: req.params.id,

      customer: req.user._id,
    })
      .select(ORDER_SELECT)
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,

        code: "ORDER_NOT_FOUND",

        message: "Order not found.",
      });
    }
    return res.status(200).json({
      success: true,

      order: formatCustomerOrder(
        order,
        true
      ),
    });
  } catch (error) {
    next(error);
  }
}
// GET /api/orders/:id/review-eligibility

export async function getCustomerOrderReviewEligibility(
  req,
  res,
  next
) {
  try {
    res.set(
      "Cache-Control",
      "private, no-store"
    );

    res.vary("Cookie");

    const result =
      await getOrderReviewEligibility({
        customerId: req.user._id,

        orderId: req.params.id,
      });

    return res.status(200).json({
      success: true,

      eligibility: result,
    });
  } catch (error) {
    if (
      error.status === 400 ||
      error.status === 404
    ) {
      return res.status(error.status).json({
        success: false,

        code: error.code,

        message: error.message,
      });
    }

    return next(error);
  }
}