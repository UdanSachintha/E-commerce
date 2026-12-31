import api from "../../../shared/services/api";

// ==========================================
// ADMINISTRATOR PROFILE
// ==========================================

// GET ADMINISTRATOR PROFILE

export const getAdminProfile = async () => {
  const response = await api.get(
    "/admin/profile"
  );

  return response.data;
};

// UPDATE ADMINISTRATOR PROFILE

export const updateAdminProfile = async (
  profileData
) => {
  const response = await api.patch(
    "/admin/profile",
    profileData
  );

  return response.data;
};

// ==========================================
// ADMINISTRATOR SECURITY
// ==========================================

// CHANGE ADMINISTRATOR PASSWORD

export const changeAdminPassword = async (
  passwordData
) => {
  const response = await api.patch(
    "/admin/profile/password",
    passwordData
  );

  return response.data;
};

// ==========================================
// STORE SETTINGS
// ==========================================

// GET STORE SETTINGS

export const getStoreSettings = async () => {
  const response = await api.get(
    "/admin/settings"
  );

  return response.data;
};

// UPDATE STORE SETTINGS

export const updateStoreSettings = async (
  settingsData
) => {
  const response = await api.patch(
    "/admin/settings",
    settingsData
  );

  return response.data;
};

// ==========================================
// NOTIFICATION PREFERENCES
// ==========================================

// GET NOTIFICATION PREFERENCES

export const getNotificationPreferences =
  async () => {
    const response = await api.get(
      "/admin/notifications/preferences"
    );

    return response.data;
  };

// UPDATE NOTIFICATION PREFERENCES

export const updateNotificationPreferences =
  async (preferencesData) => {
    const response = await api.patch(
      "/admin/notifications/preferences",
      preferencesData
    );

    return response.data;
  };