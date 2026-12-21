
import Review from "../models/Review.js";
import Product from "../models/Product.js";
import User from "../models/user.js";
import {
  moderateReview,
} from "../services/reviewService.js";

import {
  httpError,
  validateId,
  getPagination,
  paginationResult,
  searchRegex,
  validateEnum,
  validateText,
  allowFields,
} from "../utils/managementUtils.js";

export async function getReviews(req, res) {
  const { page, limit, skip } =
    getPagination(req.query);

  const filter = {};
  const search = searchRegex(req.query.search);

  if (search) {
    const [products, customers] =
      await Promise.all([
        Product.find({
          name: search,
        }).select("_id"),

        User.find({
          role: "customer",
          fullName: search,
        }).select("_id"),
      ]);

    filter.$or = [
      { title: search },
      { comment: search },
      {
        product: {
          $in: products.map((p) => p._id),
        },
      },
      {
        customer: {
          $in: customers.map((c) => c._id),
        },
      },
    ];
  }

  if (
    req.query.status &&
    req.query.status !== "all"
  ) {
    filter.status = validateEnum(
      req.query.status,
      ["pending", "approved", "rejected"],
      "review status"
    );
  }

  if (
    req.query.rating &&
    req.query.rating !== "all"
  ) {
    const rating = Number(req.query.rating);

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      throw httpError(400, "Invalid rating.");
    }

    filter.rating = rating;
  }

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("product", "name slug")
      .populate(
        "customer",
        "fullName email avatar"
      )
      .populate("moderatedBy", "fullName")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),

    Review.countDocuments(filter),
  ]);

  res.json({
    success: true,
    reviews,
    pagination: paginationResult(
      page,
      limit,
      total
    ),
  });
}

export async function getReviewStats(req, res) {
  const [groups, averages] =
    await Promise.all([
      Review.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Review.aggregate([
        { $match: { status: "approved" } },

        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
          },
        },
      ]),
    ]);

  const stats = {
    totalReviews: 0,
    pending: 0,
    approved: 0,
    rejected: 0,

    averageRating: Number(
      (averages[0]?.averageRating || 0)
        .toFixed(1)
    ),
  };

  groups.forEach((group) => {
    stats[group._id] = group.count;
    stats.totalReviews += group.count;
  });

  res.json({ success: true, stats });
}

export async function updateReviewStatus(
  req,
  res,
  next
) {
  try {
    const {
      status,
      reason,
    } = req.body;

    const review = await moderateReview({
      adminId: req.user._id,

      reviewId: req.params.id,

      status,

      reason:
        reason ??
        req.body.rejectionReason ??
        "",
    });

    return res.status(200).json({
      success: true,

      message:
        "Review status updated successfully.",

      review,
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteReview(req, res) {
  const review = await Review.findOneAndDelete({
    _id: validateId(req.params.id),
    status: "rejected",
  });

  if (!review) {
    throw httpError(
      409,
      "Only rejected reviews can be deleted."
    );
  }

  res.json({
    success: true,
    message: "Review deleted successfully.",
  });
}
