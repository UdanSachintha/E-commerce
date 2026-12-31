import api from "../../../shared/services/api";

// GET LOCATION OPTIONS

export async function getAddressLocations(
  signal
) {
  const response = await api.get(
    "/addresses/locations",
    { signal }
  );

  return response.data;
}

// GET ALL ADDRESSES

export async function getAddresses(signal) {
  const response = await api.get(
    "/addresses",
    { signal }
  );

  return response.data;
}

// GET DEFAULT ADDRESS

export async function getDefaultAddress(
  signal
) {
  const response = await api.get(
    "/addresses/default",
    { signal }
  );

  return response.data;
}

// GET SINGLE ADDRESS

export async function getAddressById(
  id,
  signal
) {
  const response = await api.get(
    `/addresses/${id}`,
    { signal }
  );

  return response.data;
}

// CREATE ADDRESS

export async function createAddress(data) {
  const response = await api.post(
    "/addresses",
    data
  );

  return response.data;
}

// UPDATE ADDRESS

export async function updateAddress(
  id,
  data
) {
  const response = await api.patch(
    `/addresses/${id}`,
    data
  );

  return response.data;
}

// SET DEFAULT ADDRESS

export async function setDefaultAddress(id) {
  const response = await api.patch(
    `/addresses/${id}/default`
  );

  return response.data;
}

// DELETE ADDRESS

export async function deleteAddress(id) {
  const response = await api.delete(
    `/addresses/${id}`
  );

  return response.data;
}