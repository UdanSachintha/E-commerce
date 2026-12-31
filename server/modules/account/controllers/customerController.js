
import User from "../../auth/models/user.js";
import Order from "../../orders/models/Order.js";

import {
  httpError,
  validateId,
  getPagination,
  paginationResult,
  searchRegex,
  allowFields,
} from "../../admin/utils/managementUtils.js";

const customerFields =
  "fullName email avatar authProvider isActive createdAt updatedAt";

export async function getCustomers(req, res) {
  const { page, limit, skip } =
    getPagination(req.query);

  const filter = { role: "customer" };
  const search = searchRegex(req.query.search);

  if (search) {
    filter.$or = [
      { fullName: search },
      { email: search },
    ];
  }

  if (req.query.status === "active") {
    filter.isActive = true;
  } else if (req.query.status === "inactive") {
    filter.isActive = false;
  } else if (
    req.query.status &&
    req.query.status !== "all"
  ) {
    throw httpError(400, "Invalid status.");
  }

  const [customers, total] =
    await Promise.all([
      User.find(filter)
        .select(customerFields)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

  const orderStats = await Order.aggregate([
    {
      $match: {
        customer: {
          $in: customers.map(
            (customer) => customer._id
          ),
        },
      },
    },

    {
      $group: {
        _id: "$customer",
        totalOrders: { $sum: 1 },

        totalSpent: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$paymentStatus", "paid"] },
                  { $eq: ["$status", "delivered"] },
                ],
              },
              "$total",
              0,
            ],
          },
        },
      },
    },
  ]);

  const statsMap = new Map(
    orderStats.map((item) => [
      String(item._id),
      item,
    ])
  );

  const result = customers.map((customer) => ({
    ...customer,

    totalOrders:
      statsMap.get(String(customer._id))
        ?.totalOrders || 0,

    totalSpent:
      statsMap.get(String(customer._id))
        ?.totalSpent || 0,
  }));

  res.json({
    success: true,
    customers: result,
    pagination: paginationResult(
      page,
      limit,
      total
    ),
  });
}

export async function getCustomerStats(
  req,
  res
) {
  const [totalCustomers, activeCustomers] =
    await Promise.all([
      User.countDocuments({
        role: "customer",
      }),

      User.countDocuments({
        role: "customer",
        isActive: true,
      }),
    ]);

  res.json({
    success: true,
    stats: {
      totalCustomers,
      activeCustomers,
      inactiveCustomers:
        totalCustomers - activeCustomers,
    },
  });
}

export async function getCustomerById(
  req,
  res
) {
  const customer = await User.findOne({
    _id: validateId(req.params.id),
    role: "customer",
  }).select(customerFields);

  if (!customer) {
    throw httpError(404, "Customer not found.");
  }

  const [orders, totalOrders] =
    await Promise.all([
      Order.find({
        customer: customer._id,
      })
        .sort({ createdAt: -1 })
        .limit(20),

      Order.countDocuments({
        customer: customer._id,
      }),
    ]);

  res.json({
    success: true,
    customer,
    orders,
    totalOrders,
  });
}

export async function updateCustomerStatus(
  req,
  res
) {
  allowFields(req.body, ["isActive"]);

  if (typeof req.body.isActive !== "boolean") {
    throw httpError(
      400,
      "isActive must be a boolean."
    );
  }

  const customer = await User.findOne({
    _id: validateId(req.params.id),
    role: "customer",
  });

  if (!customer) {
    throw httpError(404, "Customer not found.");
  }

  if (customer.isActive !== req.body.isActive) {
    customer.isActive = req.body.isActive;

    customer.tokenVersion =
      (customer.tokenVersion ?? 0) + 1;

    await customer.save();
  }

  res.json({
    success: true,
    message: customer.isActive
      ? "Customer activated successfully."
      : "Customer deactivated successfully.",

    customer: {
      _id: customer._id,
      fullName: customer.fullName,
      email: customer.email,
      isActive: customer.isActive,
    },
  });
}
