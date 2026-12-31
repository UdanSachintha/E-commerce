import Order from "../../orders/models/Order.js";
import Product from "../../catalog/models/Product.js";
import Category from "../../catalog/models/Category.js";
import User from "../../auth/models/user.js";
import Review from "../../reviews/models/Review.js";

import {
  REPORT_TIMEZONE,
  getReportPeriod,
  dateFilter,
  completedSalesFilter,
  percentageChange,
  roundMoney,
  fillDailyTrend,
} from "../utils/analyticsUtils.js";

// COMPLETED SALES SUMMARY

async function getSalesSummary(start, end) {
  const [result] = await Order.aggregate([
    {
      $match: completedSalesFilter(start, end),
    },

    {
      $group: {
        _id: null,

        revenue: {
          $sum: "$total",
        },

        subtotal: {
          $sum: "$subtotal",
        },

        deliveryCharges: {
          $sum: "$deliveryCharge",
        },

        discounts: {
          $sum: "$discount",
        },

        completedOrders: {
          $sum: 1,
        },

        productsSold: {
          $sum: {
            $sum: "$items.quantity",
          },
        },
      },
    },
  ]);

  const revenue = roundMoney(result?.revenue);

  const completedOrders =
    result?.completedOrders || 0;

  return {
    revenue,

    subtotal: roundMoney(result?.subtotal),

    deliveryCharges: roundMoney(
      result?.deliveryCharges
    ),

    discounts: roundMoney(result?.discounts),

    completedOrders,

    productsSold: result?.productsSold || 0,

    averageOrderValue:
      completedOrders > 0
        ? roundMoney(revenue / completedOrders)
        : 0,
  };
}

// DAILY SALES TREND

async function getRevenueTrend(period) {
  const rows = await Order.aggregate([
    {
      $match: completedSalesFilter(
        period.start,
        period.end
      ),
    },

    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$deliveredAt",
            timezone: REPORT_TIMEZONE,
          },
        },

        revenue: {
          $sum: "$total",
        },

        orders: {
          $sum: 1,
        },
      },
    },

    {
      $sort: {
        _id: 1,
      },
    },
  ]);

  return fillDailyTrend(rows, period);
}

// ORDER STATUS BREAKDOWN

async function getOrderBreakdown(period) {
  const rows = await Order.aggregate([
    {
      $match: {
        createdAt: dateFilter(
          period.start,
          period.end
        ),
      },
    },

    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const statuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const counts = new Map(
    rows.map((row) => [row._id, row.count])
  );

  return statuses.map((status) => ({
    status,
    count: counts.get(status) || 0,
  }));
}

// INVENTORY SUMMARY

async function getInventorySummary() {
  const [result] = await Product.aggregate([
    {
      $group: {
        _id: null,

        totalProducts: {
          $sum: 1,
        },

        activeProducts: {
          $sum: {
            $cond: ["$isActive", 1, 0],
          },
        },

        totalStock: {
          $sum: "$stock",
        },

        inStock: {
          $sum: {
            $cond: [
              {
                $gt: [
                  "$stock",
                  "$lowStockThreshold",
                ],
              },
              1,
              0,
            ],
          },
        },

        lowStock: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $gt: ["$stock", 0] },
                  {
                    $lte: [
                      "$stock",
                      "$lowStockThreshold",
                    ],
                  },
                ],
              },
              1,
              0,
            ],
          },
        },

        outOfStock: {
          $sum: {
            $cond: [
              { $eq: ["$stock", 0] },
              1,
              0,
            ],
          },
        },

        inventoryValue: {
          $sum: {
            $multiply: [
              "$stock",
              {
                $ifNull: ["$costPrice", 0],
              },
            ],
          },
        },
      },
    },

    {
      $project: {
        _id: 0,
      },
    },
  ]);

  return {
    totalProducts: result?.totalProducts || 0,
    activeProducts: result?.activeProducts || 0,
    totalStock: result?.totalStock || 0,
    inStock: result?.inStock || 0,
    lowStock: result?.lowStock || 0,
    outOfStock: result?.outOfStock || 0,

    inventoryValue: roundMoney(
      result?.inventoryValue
    ),
  };
}

// REVIEW SUMMARY

async function getReviewSummary() {
  const [statuses, ratings] = await Promise.all([
    Review.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),

    Review.aggregate([
      {
        $match: {
          status: "approved",
        },
      },

      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
        },
      },
    ]),
  ]);

  const result = {
    totalReviews: 0,
    pending: 0,
    approved: 0,
    rejected: 0,

    averageRating: Number(
      (ratings[0]?.averageRating || 0).toFixed(1)
    ),
  };

  for (const row of statuses) {
    result[row._id] = row.count;
    result.totalReviews += row.count;
  }

  return result;
}

// BEST SELLING PRODUCTS

async function getBestSellingProducts(period) {
  const rows = await Order.aggregate([
    {
      $match: completedSalesFilter(
        period.start,
        period.end
      ),
    },

    {
      $sort: {
        deliveredAt: -1,
        _id: -1,
      },
    },

    {
      $unwind: "$items",
    },

    {
      $group: {
        _id: "$items.product",

        name: {
          $first: "$items.name",
        },

        sku: {
          $first: "$items.sku",
        },

        image: {
          $first: "$items.image",
        },

        unitsSold: {
          $sum: "$items.quantity",
        },

        revenue: {
          $sum: {
            $multiply: [
              "$items.price",
              "$items.quantity",
            ],
          },
        },
      },
    },

    {
      $sort: {
        unitsSold: -1,
        revenue: -1,
        _id: 1,
      },
    },

    {
      $limit: 10,
    },
  ]);

  return rows.map((row) => ({
    ...row,
    revenue: roundMoney(row.revenue),
  }));
}

// SALES BY CATEGORY

async function getCategorySales(period) {
  const rows = await Order.aggregate([
    {
      $match: completedSalesFilter(
        period.start,
        period.end
      ),
    },

    {
      $unwind: "$items",
    },

    {
      $lookup: {
        from: Product.collection.name,
        localField: "items.product",
        foreignField: "_id",
        as: "product",
      },
    },

    {
      $unwind: {
        path: "$product",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $lookup: {
        from: Category.collection.name,
        localField: "product.category",
        foreignField: "_id",
        as: "category",
      },
    },

    {
      $unwind: {
        path: "$category",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $group: {
        _id: {
          $ifNull: [
            "$category._id",
            "uncategorized",
          ],
        },

        name: {
          $first: {
            $ifNull: [
              "$category.name",
              "Uncategorized",
            ],
          },
        },

        unitsSold: {
          $sum: "$items.quantity",
        },

        revenue: {
          $sum: {
            $multiply: [
              "$items.price",
              "$items.quantity",
            ],
          },
        },
      },
    },

    {
      $sort: {
        revenue: -1,
      },
    },
  ]);

  const total = rows.reduce(
    (sum, row) => sum + row.revenue,
    0
  );

  return rows.map((row) => ({
    ...row,

    revenue: roundMoney(row.revenue),

    percentage:
      total > 0
        ? Number(
            (
              (row.revenue / total) * 100
            ).toFixed(1)
          )
        : 0,
  }));
}

// PAYMENT METHOD BREAKDOWN

async function getPaymentBreakdown(period) {
  const rows = await Order.aggregate([
    {
      $match: completedSalesFilter(
        period.start,
        period.end
      ),
    },

    {
      $group: {
        _id: "$paymentMethod",

        count: {
          $sum: 1,
        },

        revenue: {
          $sum: "$total",
        },
      },
    },

    {
      $sort: {
        revenue: -1,
      },
    },
  ]);

  return rows.map((row) => ({
    method: row._id,
    count: row.count,
    revenue: roundMoney(row.revenue),
  }));
}

// CUSTOMER GROWTH

async function getCustomerGrowth(period) {
  const rows = await User.aggregate([
    {
      $match: {
        role: "customer",

        createdAt: dateFilter(
          period.start,
          period.end
        ),
      },
    },

    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: REPORT_TIMEZONE,
          },
        },

        customers: {
          $sum: 1,
        },
      },
    },
  ]);

  const map = new Map(
    rows.map((row) => [
      row._id,
      row.customers,
    ])
  );

  return fillDailyTrend([], period).map(
    ({ date }) => ({
      date,
      customers: map.get(date) || 0,
    })
  );
}

// DASHBOARD API

export async function getDashboard(req, res) {
  const period = getReportPeriod(req.query.period);

  const [
    currentSales,
    previousSales,
    totalOrders,
    previousOrders,
    totalCustomers,
    newCustomers,
    previousCustomers,
    inventory,
    reviews,
    revenueTrend,
    orderBreakdown,
    recentOrders,
    lowStockProducts,
    bestSellingProducts,
  ] = await Promise.all([
    getSalesSummary(
      period.start,
      period.end
    ),

    getSalesSummary(
      period.previousStart,
      period.previousEnd
    ),

    Order.countDocuments({
      createdAt: dateFilter(
        period.start,
        period.end
      ),
    }),

    Order.countDocuments({
      createdAt: dateFilter(
        period.previousStart,
        period.previousEnd
      ),
    }),

    User.countDocuments({
      role: "customer",
    }),

    User.countDocuments({
      role: "customer",

      createdAt: dateFilter(
        period.start,
        period.end
      ),
    }),

    User.countDocuments({
      role: "customer",

      createdAt: dateFilter(
        period.previousStart,
        period.previousEnd
      ),
    }),

    getInventorySummary(),

    getReviewSummary(),

    getRevenueTrend(period),

    getOrderBreakdown(period),

    Order.find({
      createdAt: dateFilter(
        period.start,
        period.end
      ),
    })
      .select(
        "orderNumber customer total status paymentStatus createdAt"
      )
      .populate("customer", "fullName")
      .sort({ createdAt: -1, _id: -1 })
      .limit(5)
      .lean(),

    Product.find({
      isActive: true,

      $expr: {
        $lte: [
          "$stock",
          "$lowStockThreshold",
        ],
      },
    })
      .select(
        "name sku stock lowStockThreshold images"
      )
      .sort({ stock: 1, name: 1 })
      .limit(5),

    getBestSellingProducts(period),
  ]);

  res.json({
    success: true,

    period,

    summary: {
      revenue: currentSales.revenue,

      revenueChange: percentageChange(
        currentSales.revenue,
        previousSales.revenue
      ),

      totalOrders,

      ordersChange: percentageChange(
        totalOrders,
        previousOrders
      ),

      totalCustomers,
      newCustomers,

      customersChange: percentageChange(
        newCustomers,
        previousCustomers
      ),

      activeProducts: inventory.activeProducts,

      averageOrderValue:
        currentSales.averageOrderValue,

      completedOrders:
        currentSales.completedOrders,
    },

    inventory,
    reviews,
    revenueTrend,
    orderBreakdown,
    recentOrders,
    lowStockProducts,
    bestSellingProducts,
  });
}

// SALES ANALYTICS API

export async function getSalesAnalytics(req, res) {
  const period = getReportPeriod(req.query.period);

  const [
    summary,
    previousSummary,
    revenueTrend,
    categorySales,
    bestSellingProducts,
    paymentBreakdown,
    customerGrowth,
    orderBreakdown,
  ] = await Promise.all([
    getSalesSummary(
      period.start,
      period.end
    ),

    getSalesSummary(
      period.previousStart,
      period.previousEnd
    ),

    getRevenueTrend(period),

    getCategorySales(period),

    getBestSellingProducts(period),

    getPaymentBreakdown(period),

    getCustomerGrowth(period),

    getOrderBreakdown(period),
  ]);

  res.json({
    success: true,

    period,

    summary: {
      ...summary,

      revenueChange: percentageChange(
        summary.revenue,
        previousSummary.revenue
      ),

      ordersChange: percentageChange(
        summary.completedOrders,
        previousSummary.completedOrders
      ),

      averageOrderValueChange: percentageChange(
        summary.averageOrderValue,
        previousSummary.averageOrderValue
      ),

      productsSoldChange: percentageChange(
        summary.productsSold,
        previousSummary.productsSold
      ),
    },

    revenueTrend,
    categorySales,
    bestSellingProducts,
    paymentBreakdown,
    customerGrowth,
    orderBreakdown,
  });
}