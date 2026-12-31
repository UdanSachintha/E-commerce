
import User from "../models/user.js";
import mongoose from "mongoose";

import {
  queueCustomerRegistered,
} from "../../notifications/services/notificationEventService.js";
import {
  generateToken,
  getCookieOptions,
} from "../utils/generateToken.js";

// =====================================
// REGISTER CUSTOMER
// POST /api/auth/register
// =====================================

export const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const session =
      await mongoose.startSession();

    let user;

    try {
      await session.withTransaction(async () => {
        const createdUsers =
          await User.create(
            [
              {
                fullName,
                email,
                password,
                role: "customer",
              },
            ],
            { session }
          );

        user = createdUsers[0];

        await queueCustomerRegistered(
          user,
          session
        );
      });
    } finally {
      await session.endSession();
    }

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create account.",
    });
  }
};


// =====================================
// LOGIN USER
// POST /api/auth/login
// =====================================

export const loginUser = async (req, res) => {
  try {
    const {
      email,
      password,
      rememberMe = false,
    } = req.body;

    const user = await User.findOne({ email })
      .select("+password");

    if (
      !user ||
      !(await user.comparePassword(password))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "This account is unavailable.",
      });
    }

    generateToken(res, user._id, rememberMe,user.tokenVersion ?? 0);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        authProvider: user.authProvider ?? "local",
      },
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to sign in.",
    });
  }
};


// =====================================
// LOGOUT USER
// POST /api/auth/logout
// =====================================

export const logoutUser = (req, res) => {
  res.clearCookie("token", getCookieOptions());

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};


// =====================================
// GET CURRENT USER
// GET /api/auth/me
// =====================================

export const getCurrentUser = (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role,
      authProvider: req.user.authProvider ?? "local",
    },
  });
};
