import api from "../../../shared/services/api";

export async function getDashboard(
  period = 30,
  signal
) {
  const response = await api.get(
    "/admin/dashboard",
    {
      params: {
        period,
      },
      signal,
    }
  );

  return response.data;
}

export async function getSalesAnalytics(
  period = 30,
  signal
) {
  const response = await api.get(
    "/admin/analytics",
    {
      params: {
        period,
      },
      signal,
    }
  );

  return response.data;
}