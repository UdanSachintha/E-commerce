import {
  isValidDistrict,
} from "../constants/sriLankaLocations.js";

export function shippingError(
  status,
  code,
  message
) {
  const error = new Error(message);

  error.status = status;
  error.code = code;

  return error;
}

// CONVERT MONEY TO INTEGER CENTS

export function toCents(value) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw shippingError(
      500,
      "INVALID_MONEY_VALUE",
      "Invalid monetary configuration."
    );
  }

  const cents = Math.round(value * 100);

  if (!Number.isSafeInteger(cents)) {
    throw shippingError(
      500,
      "INVALID_MONEY_VALUE",
      "Monetary value exceeds supported limits."
    );
  }

  return cents;
}

export function fromCents(value) {
  return value / 100;
}

// VALIDATE STORE AVAILABILITY

export function validateStoreAvailability(settings) {
  if (!settings) {
    throw shippingError(
      503,
      "STORE_SETTINGS_UNAVAILABLE",
      "Store settings are currently unavailable."
    );
  }

  if (!settings.storeActive) {
    throw shippingError(
      503,
      "STORE_INACTIVE",
      "The store is currently unavailable."
    );
  }

  if (settings.maintenanceMode) {
    throw shippingError(
      503,
      "STORE_MAINTENANCE",
      settings.maintenanceMessage ||
        "The store is temporarily under maintenance."
    );
  }

  if (!settings.deliveryEnabled) {
    throw shippingError(
      422,
      "DELIVERY_DISABLED",
      "Delivery is currently unavailable."
    );
  }

  if (settings.currency !== "LKR") {
    throw shippingError(
      503,
      "UNSUPPORTED_CURRENCY",
      "Checkout currently supports LKR only."
    );
  }
}

// VALIDATE DELIVERY ADDRESS

export function validateDeliveryAddress(address) {
  if (!address) {
    throw shippingError(
      404,
      "ADDRESS_NOT_FOUND",
      "Selected delivery address was not found."
    );
  }

  if (address.country !== "Sri Lanka") {
    throw shippingError(
      422,
      "UNSUPPORTED_COUNTRY",
      "Delivery is currently available only in Sri Lanka."
    );
  }

  if (
    !isValidDistrict(
      address.province,
      address.district
    )
  ) {
    throw shippingError(
      422,
      "INVALID_DELIVERY_LOCATION",
      "The selected delivery location is invalid."
    );
  }

  if (
    !address.addressLine1?.trim() ||
    !address.city?.trim() ||
    !/^\d{5}$/.test(address.postalCode)
  ) {
    throw shippingError(
      422,
      "INCOMPLETE_ADDRESS",
      "Please complete your delivery address."
    );
  }
}

// GET SRI LANKAN LOCAL DATE

export function getSriLankanDate(
  date = new Date()
) {
  const offset = 330 * 60 * 1000;

  return new Date(
    date.getTime() + offset
  )
    .toISOString()
    .slice(0, 10);
}

// CALCULATE ESTIMATED DELIVERY DATE

export function calculateEstimatedDeliveryDate(
  days,
  now = new Date()
) {
  if (
    !Number.isInteger(days) ||
    days < 1 ||
    days > 365
  ) {
    throw shippingError(
      500,
      "INVALID_DELIVERY_DAYS",
      "Invalid estimated delivery configuration."
    );
  }

  const localDate = getSriLankanDate(now);

  const estimatedDate = new Date(
    `${localDate}T00:00:00.000Z`
  );

  estimatedDate.setUTCDate(
    estimatedDate.getUTCDate() + days
  );

  return estimatedDate
    .toISOString()
    .slice(0, 10);
}

// CALCULATE SHIPPING QUOTE

export function calculateShippingQuote({
  subtotal,
  settings,
  address,
  now = new Date(),
}) {
  validateStoreAvailability(settings);

  validateDeliveryAddress(address);

  const subtotalCents = toCents(subtotal);

  if (subtotalCents <= 0) {
    throw shippingError(
      400,
      "EMPTY_SUBTOTAL",
      "A positive merchandise subtotal is required."
    );
  }

  const standardChargeCents = toCents(
    settings.deliveryCharge
  );

  const thresholdCents = toCents(
    settings.freeDeliveryThreshold
  );

  const qualifiesForFreeDelivery =
    settings.freeDeliveryEnabled === true &&
    subtotalCents >= thresholdCents;

  const shippingChargeCents =
    qualifiesForFreeDelivery
      ? 0
      : standardChargeCents;

  const remainingCents =
    settings.freeDeliveryEnabled
      ? Math.max(
          0,
          thresholdCents - subtotalCents
        )
      : null;

  const estimatedDeliveryDays =
    settings.estimatedDeliveryDays;

  const estimatedDeliveryDate =
    calculateEstimatedDeliveryDate(
      estimatedDeliveryDays,
      now
    );

  return {
    available: true,

    method: "standard",

    methodName: "Standard Delivery",

    currency: "LKR",

    standardCharge: fromCents(
      standardChargeCents
    ),

    shippingCharge: fromCents(
      shippingChargeCents
    ),

    shippingSavings: fromCents(
      standardChargeCents -
        shippingChargeCents
    ),

    isFreeDelivery:
      shippingChargeCents === 0,

    freeDeliveryEnabled:
      settings.freeDeliveryEnabled === true,

    freeDeliveryThreshold:
      settings.freeDeliveryEnabled
        ? fromCents(thresholdCents)
        : null,

    remainingForFreeDelivery:
      remainingCents === null
        ? null
        : fromCents(remainingCents),

    estimatedDeliveryDays,

    estimatedDeliveryDate,

    destination: {
      addressId: String(address._id),

      label: address.label,

      city: address.city,

      district: address.district,

      province: address.province,

      country: address.country,

      postalCode: address.postalCode,
    },

    quotedAt: now.toISOString(),

    expiresAt: new Date(
      now.getTime() + 5 * 60 * 1000
    ).toISOString(),
  };
}