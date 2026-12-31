import { formatPlacedOrder } from "../utils/orderPlacementUtils.js";
import { executeOrderPlacement } from "../services/orderPlacementService.js";

// HANDLE ORDER ERRORS

function handleOrderPlacementError(res, error) {
  if (error.status) {
    return res.status(error.status).json({
      success: false,

      code: error.code,

      message: error.message,

      ...(error.issues
        ? { issues: error.issues }
        : {}),

      ...(error.changes
        ? { changes: error.changes }
        : {}),
    });
  }

  if (
    error.name === "VersionError" ||
    error.hasErrorLabel?.(
      "TransientTransactionError"
    )
  ) {
    return res.status(409).json({
      success: false,

      code: "ORDER_CONFLICT",

      message:
        "A concurrent update occurred. Retry using the same checkout information.",
    });
  }

  console.error(
    "Order placement failed:",
    error
  );

  return res.status(500).json({
    success: false,

    code: "ORDER_PLACEMENT_FAILED",

    message:
      "Unable to place your order. Retry using the same checkout information.",
  });
}

// PLACE CUSTOMER ORDER
// POST /api/checkout/place-order

export async function placeOrder(req, res) {
  try {
    const customerId = req.user._id;

    const {
      checkoutToken,
      idempotencyKey,
    } = req.validatedCheckout;

    const result =
      await executeOrderPlacement({
        customerId,

        checkoutToken,

        idempotencyKey,
      });

    res.set(
      "Cache-Control",
      "no-store"
    );

    return res
      .status(result.replayed ? 200 : 201)
      .json({
        success: true,

        message: result.replayed
          ? "Your order was already placed successfully."
          : "Your order has been placed successfully.",

        replayed: result.replayed,

        order: formatPlacedOrder(
          result.order
        ),
      });
  } catch (error) {
    return handleOrderPlacementError(
      res,
      error
    );
  }
}
