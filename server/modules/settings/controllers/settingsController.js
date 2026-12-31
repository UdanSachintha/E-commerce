import StoreSettings from "../models/StoreSettings.js";

import NotificationPreferences, {
  notificationEventTypes,
} from "../../notifications/models/NotificationPreferences.js";

// ==========================================
// ALLOWED SETTINGS FIELDS
// ==========================================

const allowedSettingsFields = [
  "storeName",
  "storeDescription",
  "website",

  "businessEmail",
  "businessPhone",
  "businessAddress",
  "city",
  "country",

  "currency",
  "timezone",
  "language",

  "deliveryEnabled",
  "deliveryCharge",
  "freeDeliveryEnabled",
  "freeDeliveryThreshold",
  "estimatedDeliveryDays",

  "storeActive",
  "maintenanceMode",
  "maintenanceMessage",
];

// ==========================================
// FORMAT STORE SETTINGS RESPONSE
// ==========================================

function formatStoreSettings(settings) {
  const formattedSettings = {};

  for (const field of allowedSettingsFields) {
    formattedSettings[field] = settings[field];
  }

  return {
    ...formattedSettings,
    updatedBy: settings.updatedBy,
    createdAt: settings.createdAt,
    updatedAt: settings.updatedAt,
  };
}

// ==========================================
// RETRIEVE OR CREATE DEFAULT SETTINGS
// ==========================================

async function getOrCreateStoreSettings() {
  const existingSettings =
    await StoreSettings.findOne({
      key: "global",
    });

  if (existingSettings) {
    return existingSettings;
  }

  try {
    return await StoreSettings.create({
      key: "global",
    });
  } catch (error) {
    // Handle simultaneous initialization requests

    if (error.code === 11000) {
      const settings = await StoreSettings.findOne({
        key: "global",
      });

      if (settings) {
        return settings;
      }
    }

    throw error;
  }
}

// ==========================================
// GET STORE SETTINGS
// GET /api/admin/settings
// ==========================================

export const getStoreSettings = async (
  req,
  res,
  next
) => {
  try {
    const settings =
      await getOrCreateStoreSettings();

    return res.status(200).json({
      success: true,
      settings: formatStoreSettings(settings),
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// UPDATE STORE SETTINGS
// PATCH /api/admin/settings
// ==========================================

export const updateStoreSettings = async (
  req,
  res,
  next
) => {
  try {
    const updates = req.body;

    // 1. Retrieve existing configuration

    const settings =
      await getOrCreateStoreSettings();

    // 2. Update permitted fields only

    for (const field of allowedSettingsFields) {
      if (
        Object.prototype.hasOwnProperty.call(
          updates,
          field
        )
      ) {
        settings[field] = updates[field];
      }
    }

    // 3. Record the administrator

    settings.updatedBy = req.user._id;

    // 4. Validate and save

    await settings.save();

    // 5. Return updated settings

    return res.status(200).json({
      success: true,
      message:
        "Store settings updated successfully.",
      settings: formatStoreSettings(settings),
    });
  } catch (error) {
    // Handle Mongoose validation errors

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: Object.values(error.errors).map(
          (item) => ({
            field: item.path,
            message: item.message,
          })
        ),
      });
    }

    // Handle concurrent updates

    if (error.name === "VersionError") {
      return res.status(409).json({
        success: false,
        message:
          "Store settings were updated by another administrator. Please reload and try again.",
      });
    }

    next(error);
  }
};

// ==========================================
// FORMAT NOTIFICATION PREFERENCES
// ==========================================

function formatNotificationPreferences(
  preferences
) {
  const formattedPreferences = {};

  for (const event of notificationEventTypes) {
    formattedPreferences[event] = {
      inApp:
        preferences.notificationPreferences[event]
          .inApp,

      email:
        preferences.notificationPreferences[event]
          .email,
    };
  }

  return {
    inAppNotifications:
      preferences.inAppNotifications,

    emailNotifications:
      preferences.emailNotifications,

    notificationPreferences:
      formattedPreferences,

    salesReportFrequency:
      preferences.salesReportFrequency,

    createdAt: preferences.createdAt,

    updatedAt: preferences.updatedAt,
  };
}

// ==========================================
// RETRIEVE OR INITIALIZE PREFERENCES
// ==========================================

async function getOrCreateNotificationPreferences(
  userId
) {
  const existingPreferences =
    await NotificationPreferences.findOne({
      userId,
    });

  if (existingPreferences) {
    return existingPreferences;
  }

  try {
    return await NotificationPreferences.create({
      userId,
    });
  } catch (error) {
    // Handle simultaneous initialization

    if (error.code === 11000) {
      const preferences =
        await NotificationPreferences.findOne({
          userId,
        });

      if (preferences) {
        return preferences;
      }
    }

    throw error;
  }
}

// ==========================================
// GET NOTIFICATION PREFERENCES
// GET /api/admin/notifications/preferences
// ==========================================

export const getNotificationPreferences =
  async (req, res, next) => {
    try {
      const preferences =
        await getOrCreateNotificationPreferences(
          req.user._id
        );

      return res.status(200).json({
        success: true,

        preferences:
          formatNotificationPreferences(
            preferences
          ),
      });
    } catch (error) {
      next(error);
    }
  };

  // ==========================================
// UPDATE NOTIFICATION PREFERENCES
// PATCH /api/admin/notifications/preferences
// ==========================================

export const updateNotificationPreferences =
  async (req, res, next) => {
    try {
      const updates = req.body;

      const preferences =
        await getOrCreateNotificationPreferences(
          req.user._id
        );

      // UPDATE MASTER CHANNELS

      if (
        updates.inAppNotifications !== undefined
      ) {
        preferences.inAppNotifications =
          updates.inAppNotifications;
      }

      if (
        updates.emailNotifications !== undefined
      ) {
        preferences.emailNotifications =
          updates.emailNotifications;
      }

      // UPDATE EVENT-SPECIFIC PREFERENCES

      if (
        updates.notificationPreferences !==
        undefined
      ) {
        for (const event of notificationEventTypes) {
          const eventUpdates =
            updates.notificationPreferences[event];

          if (!eventUpdates) {
            continue;
          }

          if (
            eventUpdates.inApp !== undefined
          ) {
            preferences.notificationPreferences[
              event
            ].inApp = eventUpdates.inApp;
          }

          if (
            eventUpdates.email !== undefined
          ) {
            preferences.notificationPreferences[
              event
            ].email = eventUpdates.email;
          }
        }
      }

      // UPDATE REPORT FREQUENCY

      if (
        updates.salesReportFrequency !==
        undefined
      ) {
        preferences.salesReportFrequency =
          updates.salesReportFrequency;
      }

      // SAVE UPDATED PREFERENCES

      await preferences.save();

      return res.status(200).json({
        success: true,

        message:
          "Notification preferences updated successfully.",

        preferences:
          formatNotificationPreferences(
            preferences
          ),
      });
    } catch (error) {
      if (
        error.name === "ValidationError"
      ) {
        return res.status(400).json({
          success: false,

          message: "Validation failed.",

          errors: Object.values(
            error.errors
          ).map((item) => ({
            field: item.path,
            message: item.message,
          })),
        });
      }

      if (
        error.name === "VersionError"
      ) {
        return res.status(409).json({
          success: false,

          message:
            "Notification preferences were updated by another request. Please reload and try again.",
        });
      }

      next(error);
    }
  };