
import jwt from "jsonwebtoken";
import User from "../models/user.js";

// Check whether the user is authenticated
export const protect = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Please sign in to continue.",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session.",
    });
  }

  try {
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Account is unavailable.",
      });
    }
    
    const currentTokenVersion =
  user.tokenVersion ?? 0;

const requestTokenVersion =
  decoded.tokenVersion ?? 0;

if (
  requestTokenVersion !==
  currentTokenVersion
) {
  return res.status(401).json({
    success: false,
    message:
      "Your session has expired. Please log in again.",
  });
}

    req.user = user;

    next();

  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify session.",
    });
  }
};


// Check whether the user has the required role
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (
      !req.user ||
      !allowedRoles.includes(req.user.role)
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission.",
      });
    }

    next();
  };
};
