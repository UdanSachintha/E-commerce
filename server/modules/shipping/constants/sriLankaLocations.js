export const SRI_LANKA_LOCATIONS = Object.freeze({
  Western: [
    "Colombo",
    "Gampaha",
    "Kalutara",
  ],

  Central: [
    "Kandy",
    "Matale",
    "Nuwara Eliya",
  ],

  Southern: [
    "Galle",
    "Matara",
    "Hambantota",
  ],

  Northern: [
    "Jaffna",
    "Kilinochchi",
    "Mannar",
    "Mullaitivu",
    "Vavuniya",
  ],

  Eastern: [
    "Trincomalee",
    "Batticaloa",
    "Ampara",
  ],

  "North Western": [
    "Kurunegala",
    "Puttalam",
  ],

  "North Central": [
    "Anuradhapura",
    "Polonnaruwa",
  ],

  Uva: [
    "Badulla",
    "Monaragala",
  ],

  Sabaragamuwa: [
    "Ratnapura",
    "Kegalle",
  ],
});

export const SRI_LANKA_PROVINCES =
  Object.keys(SRI_LANKA_LOCATIONS);

export const ADDRESS_LABELS = [
  "Home",
  "Work",
  "Other",
];

export const MAX_CUSTOMER_ADDRESSES = 10;

export function isValidProvince(province) {
  return SRI_LANKA_PROVINCES.includes(province);
}

export function isValidDistrict(
  province,
  district
) {
  return (
    isValidProvince(province) &&
    SRI_LANKA_LOCATIONS[province].includes(district)
  );
}

export function normalizeSriLankanPhone(value) {
  if (typeof value !== "string") {
    return null;
  }

  const cleaned = value
    .trim()
    .replace(/[\s()-]/g, "");

  let normalized = cleaned;

  if (/^0\d{9}$/.test(cleaned)) {
    normalized = `+94${cleaned.slice(1)}`;
  } else if (/^94\d{9}$/.test(cleaned)) {
    normalized = `+${cleaned}`;
  } else if (/^0094\d{9}$/.test(cleaned)) {
    normalized = `+${cleaned.slice(2)}`;
  }

  if (!/^\+94[1-9]\d{8}$/.test(normalized)) {
    return null;
  }

  return normalized;
}