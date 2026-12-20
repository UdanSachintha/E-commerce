import { param } from "express-validator";

import { validateRequest } from "./validateRequest.js";

// VALIDATE ORDER ID

export const validateCustomerOrderId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid order ID."),

  validateRequest,
];