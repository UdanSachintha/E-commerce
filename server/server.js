import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";
import NotificationEvent from "./modules/notifications/models/NotificationEvent.js";
import Notification from "./modules/notifications/models/Notification.js";
import {
  startNotificationWorker,
  stopNotificationWorker,
} from "./modules/notifications/services/notificationEventService.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing.");
    process.exit(1);
  }

  await connectDB();

  await NotificationEvent.init();
  await Notification.init();

  startNotificationWorker();

  const server = app.listen(PORT, () => {
    console.log(
      `Server running on http://localhost:${PORT}`
    );
  });

  const shutdown = async () => {
    server.close(async () => {
      await stopNotificationWorker();
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
};

startServer();