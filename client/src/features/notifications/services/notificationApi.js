import api from "../../../shared/services/api";

export async function getNotifications(
  params = {},
  signal
) {
  const response = await api.get("/notifications", {
    params,
    signal,
  });

  return response.data;
}

export async function getUnreadNotificationCount(signal) {
  const response = await api.get(
    "/notifications/unread-count",
    { signal }
  );

  return response.data;
}

export async function getNotificationById(id, signal) {
  const response = await api.get(
    `/notifications/${encodeURIComponent(id)}`,
    { signal }
  );

  return response.data;
}

export async function markNotificationAsRead(id, signal) {
  const response = await api.patch(
    `/notifications/${encodeURIComponent(id)}/read`,
    {},
    { signal }
  );

  return response.data;
}

export async function markNotificationAsUnread(id, signal) {
  const response = await api.patch(
    `/notifications/${encodeURIComponent(id)}/unread`,
    {},
    { signal }
  );

  return response.data;
}

export async function markAllNotificationsAsRead(signal) {
  const response = await api.patch(
    "/notifications/read-all",
    {},
    { signal }
  );

  return response.data;
}

export async function deleteNotification(id, signal) {
  const response = await api.delete(
    `/notifications/${encodeURIComponent(id)}`,
    { signal }
  );

  return response.data;
}

export function getNotificationError(error) {
  const status = error?.response?.status;

  if (!error?.response) {
    return "Unable to connect. Please check your internet connection.";
  }

  if (status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  if (status === 403) {
    return "You do not have permission to perform this action.";
  }

  if (status === 404) {
    return "This notification is no longer available.";
  }

  if (status === 429) {
    return "Too many requests. Please try again shortly.";
  }

  if (status >= 500) {
    return "Something went wrong. Please try again.";
  }

  return (
    error.response.data?.message ||
    "Unable to complete the notification request."
  );
}