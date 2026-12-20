import Order from "../models/Order.js";

// FORMAT CUSTOMER ORDER RESPONSE

function formatCustomerOrder(order) {
  return {
    _id: order._id,

    orderNumber: order.orderNumber,

    orderStatus: order.orderStatus,

    currency: order.currency || "LKR",

    items: (order.items || []).map((item) => ({
      productId: item.product ?? item.productId,

      name: item.name,

      slug: item.slug,

      sku: item.sku,

      image:
        typeof item.image === "string"
          ? item.image
          : item.image?.url || "",

      quantity: item.quantity,

      price: item.price,

      salePrice: item.salePrice,

      unitPrice: item.unitPrice,

      originalSubtotal: item.originalSubtotal,

      discount: item.discount,

      subtotal: item.subtotal,
    })),

    deliveryAddress: order.deliveryAddress
      ? {
          label: order.deliveryAddress.label,

          fullName:
            order.deliveryAddress.fullName ||
            order.deliveryAddress.recipientName,

          phone:
            order.deliveryAddress.phone ||
            order.deliveryAddress.phoneNumber,

          addressLine1:
            order.deliveryAddress.addressLine1,

          addressLine2:
            order.deliveryAddress.addressLine2,

          city: order.deliveryAddress.city,

          district: order.deliveryAddress.district,

          province: order.deliveryAddress.province,

          postalCode: order.deliveryAddress.postalCode,

          country: order.deliveryAddress.country,
        }
      : null,

    shipping: order.shipping
      ? {
          method: order.shipping.method,

          deliveryCharge:
            order.shipping.charge ??
            order.shipping.deliveryCharge ??
            order.shipping.shippingCharge ??
            order.totals?.shippingCharge,

          estimatedDeliveryDays:
            order.shipping.estimatedDeliveryDays ??
            order.shipping.estimatedDays,

          estimatedDeliveryDate:
            order.shipping.estimatedDeliveryDate ??
            order.shipping.estimatedDeliveryAt,

          isFreeDelivery:
            order.shipping.isFreeDelivery ??
            (order.totals?.shippingCharge === 0),
        }
      : null,

    totals: order.totals
      ? {
          originalSubtotal:
            order.totals.originalSubtotal,

          productDiscount:
            order.totals.productDiscount,

          subtotal: order.totals.subtotal,

          couponDiscount:
            order.totals.couponDiscount,

          shippingCharge:
            order.totals.shippingCharge,

          tax: order.totals.tax,

          totalDiscount:
            order.totals.totalDiscount,

          grandTotal:
            order.totals.grandTotal,
        }
      : null,

    payment: order.payment
      ? {
          method: order.payment.method,

          status: order.payment.status,

          paidAt: order.payment.paidAt,
        }
      : null,

    createdAt: order.createdAt,

    updatedAt: order.updatedAt,

    cancelledAt: order.cancelledAt,

    deliveredAt: order.deliveredAt,
  };
}

// GET CUSTOMER ORDER DETAILS
// GET /api/orders/:id
// ACCESS: CUSTOMER ONLY

export async function getCustomerOrderById(req, res) {
  try {
    const customerId = req.user._id;

    const orderId = req.params.id;

    const order = await Order.findOne({
      _id: orderId,

      customer: customerId,
    })
      .select(
        [
          "_id",
          "orderNumber",
          "orderStatus",
          "currency",
          "items",
          "deliveryAddress",
          "shipping",
          "totals",
          "payment",
          "createdAt",
          "updatedAt",
          "cancelledAt",
          "deliveredAt",
        ].join(" ")
      )
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,

        code: "ORDER_NOT_FOUND",

        message: "Order not found.",
      });
    }

    res.set("Cache-Control", "private, no-store");

    return res.status(200).json({
      success: true,

      order: formatCustomerOrder(order),
    });
  } catch (error) {
    console.error(
      "Get customer order error:",
      error.name
    );

    return res.status(500).json({
      success: false,

      code: "ORDER_FETCH_FAILED",

      message:
        "Unable to retrieve your order. Please try again.",
    });
  }
}
