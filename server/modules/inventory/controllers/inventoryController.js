
import mongoose from "mongoose";

import Product from "../../catalog/models/Product.js";
import StockMovement from "../models/StockMovement.js";

import {
  queueStockChanged,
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

export async function getInventory(req, res) {
  const { page, limit, skip } =
    getPagination(req.query);

  const filter = {};
  const search = searchRegex(req.query.search);

  if (search) {
    filter.$or = [
      { name: search },
      { sku: search },
    ];
  }

  const status = req.query.status;

  if (status && status !== "all") {
    validateEnum(
      status,
      ["in-stock", "low-stock", "out-of-stock"],
      "stock status"
    );

    if (status === "out-of-stock") {
      filter.stock = 0;
    }

    if (status === "low-stock") {
      filter.stock = { $gt: 0 };

      filter.$expr = {
        $lte: ["$stock", "$lowStockThreshold"],
      };
    }

    if (status === "in-stock") {
      filter.$expr = {
        $gt: ["$stock", "$lowStockThreshold"],
      };
    }
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select("+costPrice")
      .populate("category", "name slug")
      .sort({ name: 1, _id: 1 })
      .skip(skip)
      .limit(limit),

    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: paginationResult(
      page,
      limit,
      total
    ),
  });
}

export async function getInventoryStats(
  req,
  res
) {
  const [stats] = await Product.aggregate([
    {
      $group: {
        _id: null,

        totalProducts: { $sum: 1 },

        totalStock: { $sum: "$stock" },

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
              { $ifNull: ["$costPrice", 0] },
            ],
          },
        },
      },
    },

    { $project: { _id: 0 } },
  ]);

  res.json({
    success: true,
    stats: stats || {
      totalProducts: 0,
      totalStock: 0,
      lowStock: 0,
      outOfStock: 0,
      inventoryValue: 0,
    },
  });
}

export async function adjustStock(req, res) {
  const id = validateId(req.params.id);

  allowFields(req.body, [
    "type",
    "quantity",
    "reason",
  ]);

  const { type, quantity } = req.body;

  validateEnum(
    type,
    ["increase", "decrease", "set"],
    "adjustment type"
  );

  const reason = validateText(
    req.body.reason,
    "reason",
    500,
    true
  );

  if (
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > 1000000000 ||
    (type !== "set" && quantity === 0)
  ) {
    throw httpError(
      400,
      "Enter a valid stock quantity."
    );
  }

  const session = await mongoose.startSession();

  let updatedProduct;

  try {
    await session.withTransaction(async () => {
      const product = await Product.findById(id)
        .session(session);

      if (!product) {
        throw httpError(404, "Product not found.");
      }

      const previousStock = product.stock;

      let newStock = quantity;

      if (type === "increase") {
        newStock = previousStock + quantity;
      }

      if (type === "decrease") {
        newStock = previousStock - quantity;
      }

      if (
        newStock < 0 ||
        newStock > 1000000000
      ) {
        throw httpError(
          400,
          "The resulting stock quantity is invalid."
        );
      }

      if (newStock === previousStock) {
        throw httpError(
          400,
          "The adjustment does not change stock."
        );
      }

      product.stock = newStock;

      await product.save({ session });

      const movements =
        await StockMovement.create(
        [
          {
            product: product._id,
            type,
            quantity,
            previousStock,
            newStock,
            reason,
            performedBy: req.user._id,
          },
        ],
        { session }
      );

      await queueStockChanged({
        product,
        previousStock,
        previousThreshold:
          product.lowStockThreshold,
        movementId: movements[0]._id,
        session,
      });

      updatedProduct = product.toJSON();
    });
  } finally {
    await session.endSession();
  }

  res.json({
    success: true,
    message: "Stock adjusted successfully.",
    product: updatedProduct,
  });
}

export async function getStockMovements(
  req,
  res
) {
  const { page, limit, skip } =
    getPagination(req.query);

  const filter = {};

  if (req.query.product) {
    filter.product = validateId(
      req.query.product
    );
  }

  const [movements, total] =
    await Promise.all([
      StockMovement.find(filter)
        .populate("product", "name sku")
        .populate(
          "performedBy",
          "fullName email"
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),

      StockMovement.countDocuments(filter),
    ]);

  res.json({
    success: true,
    movements,
    pagination: paginationResult(
      page,
      limit,
      total
    ),
  });
}
