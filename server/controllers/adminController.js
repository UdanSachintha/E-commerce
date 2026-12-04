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

// ==========================================
// CHANGE ADMINISTRATOR PASSWORD
// PATCH /api/admin/profile/password
// ==========================================

export const changeAdminPassword = async (
  req,
  res,
  next
) => {
  try {
    const {
      currentPassword,
      newPassword,
    } = req.body;

    // 1. Retrieve the authenticated admin

    const user = await User.findOne({
      _id: req.user._id,
      role: "admin",
      isActive: true,
    }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message:
          "Active administrator account not found.",
      });
    }

    // 2. Confirm authentication method

    if (
      user.authProvider !== "local" ||
      !user.password
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Password changes are only available for password-based accounts.",
      });
    }

    // 3. Verify session version again

    if (
      (user.tokenVersion ?? 0) !==
      (req.user.tokenVersion ?? 0)
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Your session has expired. Please log in again.",
      });
    }

    // 4. Verify current password

    const isPasswordCorrect =
      await user.comparePassword(
        currentPassword
      );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message:
          "Current password is incorrect.",
      });
    }

    // 5. Prevent reuse of current password

    const isSamePassword =
      await user.comparePassword(
        newPassword
      );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be different from your current password.",
      });
    }

    // 6. Assign new password

    user.password = newPassword;

    // 7. Invalidate previously issued tokens

    user.tokenVersion =
      (user.tokenVersion ?? 0) + 1;

    // 8. Save user
    // Existing pre-save middleware hashes password

    await user.save();

    // 9. Clear authentication cookie

    res.clearCookie("jwt", {
      httpOnly: true,

      secure:
        process.env.NODE_ENV === "production",

      sameSite: "lax",

      path: "/",
    });

    // 10. Return success response

    return res.status(200).json({
      success: true,
      message:
        "Password changed successfully. Please log in again.",
      requiresLogin: true,
    });

  } catch (error) {
    if (error.name === "VersionError") {
      return res.status(409).json({
        success: false,
        message:
          "Your account was updated by another request. Please log in again.",
      });
    }

    next(error);
  }
};