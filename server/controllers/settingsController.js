import StoreSettings from "../models/StoreSettings.js";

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