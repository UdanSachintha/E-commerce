import User from "../models/user.js";

// ==========================================
// FORMAT ADMINISTRATOR PROFILE
// ==========================================

function formatAdminProfile(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    avatar: user.avatar || "",
    authProvider: user.authProvider,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

// ==========================================
// GET ADMINISTRATOR PROFILE
// GET /api/admin/profile
// ==========================================

export const getAdminProfile = async (
  req,
  res,
  next
) => {
  try {
    const user = await User.findById(
      req.user._id
    ).select(
      "fullName email role avatar authProvider " +
      "isActive createdAt updatedAt"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Administrator account not found.",
      });
    }

    if (
      user.role !== "admin" ||
      !user.isActive
    ) {
      return res.status(403).json({
        success: false,
        message: "Administrator access required.",
      });
    }

    return res.status(200).json({
      success: true,
      user: formatAdminProfile(user),
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE ADMINISTRATOR PROFILE
// PATCH /api/admin/profile
// ==========================================

export const updateAdminProfile = async (
  req,
  res,
  next
) => {
  try {
    const { fullName } = req.body;

    const user = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        role: "admin",
        isActive: true,
      },
      {
        $set: {
          fullName: fullName.trim(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select(
      "fullName email role avatar authProvider " +
      "isActive createdAt updatedAt"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message:
          "Active administrator account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Administrator profile updated successfully.",
      user: formatAdminProfile(user),
    });
  } catch (error) {
    next(error);
  }
};