import api from "../../../shared/services/api";

export async function getShippingQuote(
  addressId,
  signal
) {
  const response = await api.post(
    "/shipping/quote",
    {
      addressId,
    },
    {
      signal,
    }
  );

  return response.data;
}