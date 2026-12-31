
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import authRoutes from "./modules/auth/routes/authRoutes.js";
import adminRoutes from "./modules/admin/routes/adminRoutes.js";
import categoryRoutes from "./modules/catalog/routes/categoryRoutes.js";
import productRoutes from "./modules/catalog/routes/productRoutes.js";
import cartRoutes from "./modules/cart/routes/cartRoutes.js";
import wishlistRoutes from "./modules/wishlist/routes/wishlistRoutes.js";
import addressRoutes from "./modules/account/routes/addressRoutes.js";
import shippingRoutes from "./modules/shipping/routes/shippingRoutes.js";
import checkoutRoutes from "./modules/checkout/routes/checkoutRoutes.js";
import customerOrderRoutes from "./modules/orders/routes/customerOrderRoutes.js";
import reviewRoutes from "./modules/reviews/routes/reviewRoutes.js";
import notificationRoutes from "./modules/notifications/routes/notificationRoutes.js";

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Request body middleware
app.use(express.json({ limit: "100kb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "100kb",
  })
);

// Cookie middleware
app.use(cookieParser());

// Reject unexpected browser origins on
// requests that change server state
app.use((req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];
  const origin = req.get("Origin");

  if (
    !safeMethods.includes(req.method) &&
    origin &&
    origin !== process.env.CLIENT_URL
  ) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  next();
});

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to E-commerce API",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend is running successfully.",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/shipping", shippingRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/orders", customerOrderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications",notificationRoutes);

// Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.message);

  const status =
    err.status === 400 || err.status === 413
      ? err.status
      : 500;

  res.status(status).json({
    success: false,
    message:
      status === 400
        ? "Invalid request body."
        : status === 413
        ? "Request body is too large."
        : "Internal server error.",
  });
});

export default app;
