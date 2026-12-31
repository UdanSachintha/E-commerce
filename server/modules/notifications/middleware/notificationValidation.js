import {
  NOTIFICATION_CATEGORIES,
} from "../models/Notification.js";

import {
  NOTIFICATION_SORT_OPTIONS,
} from "../services/notificationService.js";

const READ_STATUSES = [
  "all",
  "read",
  "unread",
];

const ALLOWED_QUERY_FIELDS = [
  "page",
  "limit",
  "readStatus",
  "category",
  "sort",
];

function validationError(
  res,
  message,
  code = "VALIDATION_ERROR"
) {
  return res.status(400).json({
    success: false,
    code,
    message,
  });
}

function parsePositiveInteger(
  value,
  defaultValue,
  maximum
) {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== "string" ||
    !/^[1-9]\d*$/.test(value)
  ) {
    return null;
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number < 1 ||
    number > maximum
  ) {
    return null;
  }

  return number;
}

export function validateNotificationQuery(
  req,
  res,
  next
) {
  const query = req.query;

  const unknownFields =
    Object.keys(query).filter(
      (field) =>
        !ALLOWED_QUERY_FIELDS.includes(
          field
        )
    );

  if (unknownFields.length > 0) {
    return validationError(
      res,
      `Unsupported query parameter: ${unknownFields[0]}.`
    );
  }

  const page = parsePositiveInteger(
    query.page,
    1,
    10000
  );

  const limit = parsePositiveInteger(
    query.limit,
    20,
    100
  );

  if (page === null) {
    return validationError(
      res,
      "Page must be an integer between 1 and 10000.",
      "INVALID_PAGE"
    );
  }

  if (limit === null) {
    return validationError(
      res,
      "Limit must be an integer between 1 and 100.",
      "INVALID_LIMIT"
    );
  }

  const readStatus =
    query.readStatus ?? "all";

  const category =
    query.category ?? "all";

  const sort =
    query.sort ?? "newest";

  if (
    typeof readStatus !== "string" ||
    !READ_STATUSES.includes(readStatus)
  ) {
    return validationError(
      res,
      "Read status must be all, read or unread.",
      "INVALID_READ_STATUS"
    );
  }

  if (
    typeof category !== "string" ||
    ![
      "all",
      ...NOTIFICATION_CATEGORIES,
    ].includes(category)
  ) {
    return validationError(
      res,
      "Invalid notification category.",
      "INVALID_CATEGORY"
    );
  }

  if (
    typeof sort !== "string" ||
    !NOTIFICATION_SORT_OPTIONS.includes(
      sort
    )
  ) {
    return validationError(
      res,
      "Sort must be newest, oldest or unread-first.",
      "INVALID_SORT"
    );
  }

  req.validatedNotificationQuery = {
    page,
    limit,
    readStatus,
    category,
    sort,
  };

  next();
}

export function validateNotificationId(
  req,
  res,
  next
) {
  const { id } = req.params;

  if (
    typeof id !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(id)
  ) {
    return validationError(
      res,
      "Invalid notification ID.",
      "INVALID_NOTIFICATION_ID"
    );
  }

  next();
}

export function validateEmptyNotificationBody(
  req,
  res,
  next
) {
  if (req.body === undefined) {
    return next();
  }

  if (
    req.body === null ||
    typeof req.body !== "object" ||
    Array.isArray(req.body) ||
    Object.keys(req.body).length > 0
  ) {
    return validationError(
      res,
      "This endpoint does not accept request body fields.",
      "UNEXPECTED_REQUEST_BODY"
    );
  }

  next();
}