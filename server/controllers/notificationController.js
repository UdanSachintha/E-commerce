import {
  getNotifications,
  getUnreadCount,
  getNotificationById,
  markNotificationAsRead,
  markNotificationAsUnread,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../services/notificationService.js";

function getRecipientContext(req) {
  return {
    recipientId: req.user._id,
    recipientRole: req.user.role,
  };
}

function handleNotificationError(
  error,
  res
) {
  const statusCode = error.statusCode;

  if (
    Number.isInteger(statusCode) &&
    statusCode >= 400 &&
    statusCode < 500
  ) {
    return res.status(statusCode).json({
      success: false,

      code:
        error.code ||
        "NOTIFICATION_ERROR",

      message: error.message,
    });
  }

  console.error(
    "Notification API error:",
    error
  );

  return res.status(500).json({
    success: false,

    code: "INTERNAL_SERVER_ERROR",

    message:
      "Unable to complete the notification request. Please try again.",
  });
}

// GET /api/notifications

export async function listNotifications(
  req,
  res
) {
  try {
    const result =
      await getNotifications({
        ...req.validatedNotificationQuery,

        ...getRecipientContext(req),
      });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res
    );
  }
}

// GET /api/notifications/unread-count

export async function getNotificationUnreadCount(
  req,
  res
) {
  try {
    const unreadCount =
      await getUnreadCount(
        getRecipientContext(req)
      );

    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res
    );
  }
}

// GET /api/notifications/:id

export async function getNotificationDetails(
  req,
  res
) {
  try {
    const notification =
      await getNotificationById({
        ...getRecipientContext(req),

        notificationId:
          req.params.id,
      });

    return res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res
    );
  }
}

// PATCH /api/notifications/:id/read

export async function readNotification(
  req,
  res
) {
  try {
    const notification =
      await markNotificationAsRead({
        ...getRecipientContext(req),

        notificationId:
          req.params.id,
      });

    return res.status(200).json({
      success: true,

      message:
        "Notification marked as read.",

      notification,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res
    );
  }
}

// PATCH /api/notifications/:id/unread

export async function unreadNotification(
  req,
  res
) {
  try {
    const notification =
      await markNotificationAsUnread({
        ...getRecipientContext(req),

        notificationId:
          req.params.id,
      });

    return res.status(200).json({
      success: true,

      message:
        "Notification marked as unread.",

      notification,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res
    );
  }
}

// PATCH /api/notifications/read-all

export async function readAllNotifications(
  req,
  res
) {
  try {
    const result =
      await markAllNotificationsAsRead(
        getRecipientContext(req)
      );

    return res.status(200).json({
      success: true,

      message:
        "Existing unread notifications marked as read.",

      modifiedCount:
        result.modifiedCount,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res
    );
  }
}

// DELETE /api/notifications/:id

export async function removeNotification(
  req,
  res
) {
  try {
    const result =
      await deleteNotification({
        ...getRecipientContext(req),

        notificationId:
          req.params.id,
      });

    return res.status(200).json({
      success: true,

      message:
        "Notification deleted successfully.",

      ...result,
    });
  } catch (error) {
    return handleNotificationError(
      error,
      res
    );
  }
}