import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useLocation,
  useParams,
} from "react-router-dom";

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  MapPin,
  Package,
  Phone,
  Printer,
  RefreshCw,
  ShoppingBag,
  Star,
  Truck,
  Wallet,
  WifiOff,
  XCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import useOrderConfirmation from
  "../hooks/useOrderConfirmation";

import useOrderReviews from
  "../hooks/useOrderReviews";

import {
  OrderItemReviewActions,
  OrderReviewDialog,
} from "../../reviews/components/ReviewFormModal";

import formatCurrency from
  "../../../shared/utils/formatCurrency";

// UI CONSTANTS

const panelClass =
  "rounded-2xl border border-[#DCDDD7] bg-white p-5 sm:p-6";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F483A] px-6 py-3 font-medium text-white transition hover:bg-[#17382D] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCDDD7] bg-white px-6 py-3 font-medium text-[#1F483A] transition hover:bg-[#E8EEE5] disabled:cursor-not-allowed disabled:opacity-50";

// ORDER STATUS CONFIGURATION

const orderStatusConfig = {
  pending: {
    label: "Pending confirmation",

    style: "bg-amber-50 text-amber-700",
  },

  confirmed: {
    label: "Confirmed",

    style: "bg-blue-50 text-blue-700",
  },

  processing: {
    label: "Processing",

    style: "bg-purple-50 text-purple-700",
  },

  shipped: {
    label: "Shipped",

    style: "bg-indigo-50 text-indigo-700",
  },

  delivered: {
    label: "Delivered",

    style: "bg-green-50 text-green-700",
  },

  cancelled: {
    label: "Cancelled",

    style: "bg-red-50 text-red-700",
  },
};

// PAYMENT STATUS CONFIGURATION

const paymentStatusConfig = {
  pending: {
    label: "Payment pending",

    style: "bg-amber-50 text-amber-700",
  },

  unpaid: {
    label: "Unpaid",

    style: "bg-amber-50 text-amber-700",
  },

  paid: {
    label: "Paid",

    style: "bg-green-50 text-green-700",
  },

  failed: {
    label: "Payment failed",

    style: "bg-red-50 text-red-700",
  },

  refunded: {
    label: "Refunded",

    style: "bg-blue-50 text-blue-700",
  },

  cancelled: {
    label: "Payment cancelled",

    style: "bg-gray-100 text-gray-700",
  },
};

// FORMAT MONEY

function money(value) {
  if (
    value === undefined ||
    value === null ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return formatCurrency(Number(value));
}

// FORMAT DATE

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat(
    "en-GB",

    {
      day: "numeric",

      month: "long",

      year: "numeric",

      timeZone: "Asia/Colombo",
    }
  ).format(date);
}

// FORMAT DATE AND TIME

function formatDateTime(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat(
    "en-GB",

    {
      day: "2-digit",

      month: "2-digit",

      year: "numeric",

      hour: "2-digit",

      minute: "2-digit",

      hour12: true,

      timeZone: "Asia/Colombo",
    }
  ).format(date);
}

// FORMAT PAYMENT METHOD

function paymentMethodLabel(method) {
  if (
    method === "cod" ||
    method === "cash-on-delivery"
  ) {
    return "Cash on Delivery";
  }

  if (method === "card") {
    return "Card payment";
  }

  return method
    ? String(method).replace(/[-_]/g, " ")
    : "Not available";
}

// STATUS BADGE

function StatusBadge({
  status,
  type = "order",
}) {
  const config =
    type === "payment"
      ? paymentStatusConfig
      : orderStatusConfig;

  const item = config[status] || {
    label: status || "Unknown",

    style: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${item.style}`}
    >
      {item.label}
    </span>
  );
}

// CHECKOUT PROGRESS

function CheckoutProgress() {
  const steps = [
    "Shopping cart",
    "Checkout",
    "Confirmation",
  ];

  return (
    <div className="no-print mx-auto mb-10 flex max-w-2xl items-center">
      {steps.map((step, index) => (
        <div
          key={step}
          className="flex flex-1 items-center last:flex-none"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1F483A] text-white">
              <Check size={18} />
            </div>

            <span
              className={`text-center text-xs sm:text-sm ${
                index === 2
                  ? "font-semibold text-[#1F483A]"
                  : "text-[#737D76]"
              }`}
            >
              {step}
            </span>
          </div>

          {index < steps.length - 1 && (
            <div className="mx-2 mb-6 h-px flex-1 bg-[#1F483A] sm:mx-5" />
          )}
        </div>
      ))}
    </div>
  );
}

// SECTION HEADING

function SectionHeading({
  icon: Icon,
  title,
  description,
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EEE5] text-[#1F483A]">
        <Icon size={20} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-[#1D392F]">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-sm text-[#737D76]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

// SUMMARY ROW

function SummaryRow({
  label,
  value,
  highlight = false,
}) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-[#737D76]">
        {label}
      </span>

      <span
        className={`text-right font-medium ${
          highlight
            ? "text-[#1F483A]"
            : "text-[#1D392F]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// ORDER CONFIRMATION HEADER

function ConfirmationHeader({
  order,
  isDetails,
}) {
  const cancelled =
    order.orderStatus === "cancelled";

  const delivered =
    order.orderStatus === "delivered";

  async function copyOrderNumber() {
    try {
      await navigator.clipboard.writeText(
        order.orderNumber
      );

      toast.success(
        "Order number copied."
      );
    } catch {
      toast.error(
        "Unable to copy the order number."
      );
    }
  }

  return (
    <section className="mb-8 rounded-2xl border border-[#DCDDD7] bg-white px-5 py-10 text-center sm:px-10 sm:py-12">
      <div
        className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full ${
          cancelled
            ? "bg-red-50 text-red-600"
            : "bg-[#E8EEE5] text-[#1F483A]"
        }`}
      >
        {cancelled ? (
          <XCircle size={50} />
        ) : (
          <CheckCircle2 size={50} />
        )}
      </div>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-[#1D392F] sm:text-4xl">
        {isDetails
          ? cancelled
            ? "Order details"
            : delivered
              ? "Your order has been delivered"
              : "Order details"
          : cancelled
          ? "Your order was cancelled"
          : delivered
            ? "Your order has been delivered"
            : "Thank you for your order!"}
      </h1>

      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#737D76] sm:text-base">
        {isDetails
          ? "Review your order status, products, delivery, and payment information below."
          : cancelled
          ? "This order is no longer active. You can review its details below."
          : delivered
            ? "Thank you for shopping with VELORA. We hope you enjoy your purchase."
            : "Your order has been successfully placed. You can find your order and delivery information below."}
      </p>

      <div className="mx-auto mt-7 max-w-md rounded-xl bg-[#F8F7F4] p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[#737D76]">
          Order number
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <span className="break-all text-lg font-bold text-[#1F483A] sm:text-xl">
            {order.orderNumber}
          </span>

          <button
            type="button"
            onClick={copyOrderNumber}
            aria-label="Copy order number"
            className="no-print rounded-lg p-2 text-[#1F483A] transition hover:bg-[#E8EEE5]"
          >
            <Copy size={17} />
          </button>
        </div>

        <div className="mt-4">
          <StatusBadge
            status={order.orderStatus}
          />
        </div>

        <p className="mt-4 text-xs text-[#737D76]">
          Placed on{" "}
          {formatDateTime(order.createdAt)}
        </p>
      </div>
    </section>
  );
}

// ORDER PROGRESS

function OrderProgress({ order }) {
  if (order.orderStatus === "cancelled") {
    return (
      <section className={panelClass}>
        <SectionHeading
          icon={XCircle}
          title="Order cancelled"
        />

        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          This order has been cancelled.

          {order.cancelledAt && (
            <p className="mt-2">
              Cancelled on{" "}
              {formatDateTime(
                order.cancelledAt
              )}
            </p>
          )}
        </div>
      </section>
    );
  }

  const steps = [
    {
      status: "pending",

      label: "Order placed",

      icon: ShoppingBag,
    },

    {
      status: "confirmed",

      label: "Confirmed",

      icon: CheckCircle2,
    },

    {
      status: "processing",

      label: "Processing",

      icon: Package,
    },

    {
      status: "shipped",

      label: "Shipped",

      icon: Truck,
    },

    {
      status: "delivered",

      label: "Delivered",

      icon: MapPin,
    },
  ];

  const currentIndex =
    steps.findIndex(
      (step) =>
        step.status === order.orderStatus
    );

  return (
    <section className={panelClass}>
      <SectionHeading
        icon={Package}
        title="Order progress"
        description="Follow the current status of your order."
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:gap-0">
        {steps.map((step, index) => {
          const Icon = step.icon;

          const complete =
            index <= currentIndex;

          return (
            <div
              key={step.status}
              className="flex flex-1 items-center last:flex-none"
            >
              <div className="flex items-center gap-3 sm:flex-col sm:gap-2">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                    complete
                      ? "bg-[#1F483A] text-white"
                      : "bg-[#F8F7F4] text-[#A8B8AB]"
                  }`}
                >
                  <Icon size={19} />
                </div>

                <span
                  className={`text-xs ${
                    complete
                      ? "font-medium text-[#1F483A]"
                      : "text-[#737D76]"
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`mx-2 mb-5 hidden h-px flex-1 sm:block ${
                    index < currentIndex
                      ? "bg-[#1F483A]"
                      : "bg-[#DCDDD7]"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// DELIVERY ADDRESS

function DeliveryAddress({ address }) {
  return (
    <section className={panelClass}>
      <SectionHeading
        icon={MapPin}
        title="Delivery address"
        description="Address recorded when the order was placed."
      />

      {!address ? (
        <p className="text-sm text-[#737D76]">
          Delivery address is unavailable.
        </p>
      ) : (
        <div className="rounded-xl bg-[#F8F7F4] p-4">
          {address.label && (
            <span className="mb-3 inline-flex rounded-full bg-[#E8EEE5] px-3 py-1 text-xs font-medium text-[#1F483A]">
              {address.label}
            </span>
          )}

          <p className="font-semibold text-[#1D392F]">
            {address.fullName}
          </p>

          <div className="mt-2 space-y-1 text-sm leading-relaxed text-[#737D76]">
            <p>
              {address.addressLine1}
            </p>

            {address.addressLine2 && (
              <p>
                {address.addressLine2}
              </p>
            )}

            <p>
              {[
                address.city,
                address.district,
                address.postalCode,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>

            <p>
              {[
                address.province,
                address.country,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>

          {address.phone && (
            <div className="mt-4 flex items-center gap-2 border-t border-[#DCDDD7] pt-4 text-sm text-[#1D392F]">
              <Phone
                size={16}
                className="text-[#1F483A]"
              />

              {address.phone}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// SHIPPING INFORMATION

function ShippingInformation({ order }) {
  const shipping = order.shipping;

  const cancelled =
    order.orderStatus === "cancelled";

  const delivered =
    order.orderStatus === "delivered";

  const charge =
    order.totals?.shippingCharge ??
    shipping?.deliveryCharge;

  const estimatedDate =
    shipping?.estimatedDeliveryDate;

  const method =
    shipping?.method === "standard"
      ? "Standard delivery"
      : shipping?.method
        ? String(shipping.method)
            .replace(/[-_]/g, " ")
        : "Not available";

  return (
    <section className={panelClass}>
      <SectionHeading
        icon={Truck}
        title="Shipping information"
      />

      <div className="space-y-4">
        <SummaryRow
          label="Delivery method"
          value={method}
        />

        <SummaryRow
          label="Delivery charge"
          value={
            charge === 0
              ? "FREE"
              : money(charge)
          }
          highlight
        />

        {shipping?.estimatedDeliveryDays != null &&
          !cancelled &&
          !delivered && (
            <SummaryRow
              label="Estimated duration"
              value={`${shipping.estimatedDeliveryDays} days`}
            />
          )}

        <div className="flex items-start gap-3 rounded-xl bg-[#E8EEE5] p-4">
          <CalendarDays
            size={22}
            className="mt-1 shrink-0 text-[#1F483A]"
          />

          <div>
            <p className="text-sm text-[#737D76]">
              {cancelled
                ? "Delivery status"
                : delivered
                  ? "Delivery completed"
                  : "Estimated delivery date"}
            </p>

            <p className="mt-1 font-semibold text-[#1F483A]">
              {cancelled
                ? "Cancelled"
                : delivered
                  ? formatDate(
                      order.deliveredAt
                    )
                  : estimatedDate
                    ? formatDate(
                        estimatedDate
                      )
                    : "To be confirmed"}
            </p>

            {!cancelled && !delivered && (
              <p className="mt-2 text-xs leading-relaxed text-[#737D76]">
                This is the estimated delivery date recorded with your order. Actual delivery may vary.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// PAYMENT INFORMATION

function PaymentInformation({ order }) {
  const payment = order.payment;

  const total =
    order.totals?.grandTotal;

  const cancelled =
    order.orderStatus === "cancelled";

  const paid =
    payment?.status === "paid";

  const refunded =
    payment?.status === "refunded";

  const isCOD =
    payment?.method === "cod" ||
    payment?.method === "cash-on-delivery";

  const awaitingPayment =
    payment?.status === "pending" ||
    payment?.status === "unpaid";

  const payableOnDelivery =
    !cancelled &&
    isCOD &&
    awaitingPayment &&
    order.orderStatus !== "delivered";

  return (
    <section className={panelClass}>
      <SectionHeading
        icon={Wallet}
        title="Payment information"
      />

      <div className="space-y-4">
        <SummaryRow
          label="Payment method"
          value={paymentMethodLabel(
            payment?.method
          )}
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-[#737D76]">
            Payment status
          </span>

          <StatusBadge
            type="payment"
            status={payment?.status}
          />
        </div>

        {paid && payment?.paidAt && (
          <SummaryRow
            label="Paid on"
            value={formatDateTime(
              payment.paidAt
            )}
          />
        )}

        <div className="rounded-xl bg-[#F8F7F4] p-5">
          <p className="text-sm text-[#737D76]">
            {cancelled
              ? "Original order total"
              : refunded
                ? "Original order total"
                : paid
                  ? "Order total — paid"
                  : payableOnDelivery
                    ? "Amount payable on delivery"
                    : "Order total"}
          </p>

          <p className="mt-2 text-2xl font-bold text-[#1F483A]">
            {money(total)}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-[#737D76]">
            {cancelled
              ? "This order is cancelled. Contact the store if you have questions about any previous payment."
              : refunded
                ? "The payment status is recorded as refunded."
                : paid
                  ? "Your order payment has been recorded as paid."
                  : payableOnDelivery
                    ? "Pay for your order when it arrives at your delivery address."
                    : "Please refer to the current payment status above."}
          </p>
        </div>
      </div>
    </section>
  );
}

// PRODUCT IMAGE

function ProductImage({
  image,
  name,
}) {
  const [failed, setFailed] =
    useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F8F7F4] sm:h-24 sm:w-24">
      {image && !failed ? (
        <img
          src={image}
          alt={name}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Package
          size={28}
          className="text-[#A8B8AB]"
        />
      )}
    </div>
  );
}

// ORDER ITEM SNAPSHOT

function OrderItem({
  item,
  reviewState,
  onOpenReview,
}) {
  return (
    <div className="receipt-item flex flex-wrap items-start gap-4 border-b border-[#DCDDD7] py-5 last:border-b-0 sm:flex-nowrap">
      <ProductImage
        image={item.image}
        name={item.name}
      />

      <div className="min-w-0 flex-1">
        <div>
          <h3 className="break-words font-semibold text-[#1D392F]">
            {item.name}
          </h3>

          <p className="mt-1 text-xs text-[#737D76]">
            SKU: {item.sku || "—"}
          </p>

          <p className="mt-2 text-sm text-[#737D76]">
            Quantity: {item.quantity}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-[#1F483A]">
              {money(item.unitPrice)}
            </span>

            {item.price > item.unitPrice && (
              <span className="text-xs text-[#737D76] line-through">
                {money(item.price)}
              </span>
            )}

            <span className="text-xs text-[#737D76]">
              / item
            </span>
          </div>
        </div>

        {reviewState && (
          <div className="no-print">
            <OrderItemReviewActions
              item={item}
              reviewState={reviewState}
              onOpen={onOpenReview}
            />
          </div>
        )}
      </div>

      <div className="ml-auto text-right">
        <p className="font-semibold text-[#1D392F]">
          {money(item.subtotal)}
        </p>

        {item.originalSubtotal >
          item.subtotal && (
            <p className="mt-1 text-xs text-[#737D76] line-through">
              {money(
                item.originalSubtotal
              )}
            </p>
          )}
      </div>
    </div>
  );
}

// ORDER SUMMARY

function OrderSummary({
  order,
  reviewState,
  onOpenReview,
}) {
  const items = order.items || [];

  const totals = order.totals || {};

  const quantity = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0),

    0
  );

  return (
    <section className={panelClass}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-[#1D392F]">
          Order summary
        </h2>

        <span className="text-sm text-[#737D76]">
          {quantity} items
        </span>
      </div>

      {items.length === 0 ? (
        <p className="py-6 text-sm text-[#737D76]">
          Order item information is unavailable.
        </p>
      ) : (
        <div>
          {items.map((item, index) => (
            <OrderItem
              key={
                item._id ||
                item.productId ||
                index
              }
              item={item}
              reviewState={reviewState}
              onOpenReview={onOpenReview}
            />
          ))}
        </div>
      )}

      <div className="mt-5 space-y-4 border-t border-[#DCDDD7] pt-5">
        <SummaryRow
          label="Original subtotal"
          value={money(
            totals.originalSubtotal
          )}
        />

        {totals.productDiscount > 0 && (
          <SummaryRow
            label="Product discount"
            value={`− ${money(
              totals.productDiscount
            )}`}
            highlight
          />
        )}

        <SummaryRow
          label="Subtotal"
          value={money(totals.subtotal)}
        />

        {totals.couponDiscount > 0 && (
          <SummaryRow
            label="Coupon discount"
            value={`− ${money(
              totals.couponDiscount
            )}`}
            highlight
          />
        )}

        <SummaryRow
          label="Delivery charge"
          value={
            totals.shippingCharge === 0
              ? "FREE"
              : money(
                  totals.shippingCharge
                )
          }
          highlight={
            totals.shippingCharge === 0
          }
        />

        {totals.tax > 0 && (
          <SummaryRow
            label="Tax"
            value={money(totals.tax)}
          />
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCDDD7] pt-5">
        <span className="font-semibold text-[#1D392F]">
          Order total
        </span>

        <span className="text-2xl font-bold text-[#1F483A]">
          {money(totals.grandTotal)}
        </span>
      </div>

      <p className="mt-2 text-right text-xs text-[#737D76]">
        Currency: {order.currency || "LKR"}
      </p>

      {totals.totalDiscount > 0 && (
        <div className="mt-5 rounded-xl bg-[#E8EEE5] p-4 text-center text-sm font-medium text-[#1F483A]">
          Total savings:{" "}
          {money(totals.totalDiscount)}
        </div>
      )}
    </section>
  );
}

function OrderReviewSummary({
  reviewState,
}) {
  if (!reviewState.enabled) {
    return null;
  }

  return (
    <section
      id="order-reviews"
      className="no-print scroll-mt-28 rounded-2xl border border-[#DCDDD7] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8EEE5]">
            <Star
              size={22}
              className="text-[#1F483A]"
            />
          </div>

          <div>
            <h2 className="font-semibold text-[#1D392F]">
              Review your purchases
            </h2>

            <p className="mt-1 text-xs text-[#737D76]">
              Share feedback about your delivered products.
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Refresh order reviews"
          disabled={
            reviewState.loading ||
            reviewState.refreshing ||
            reviewState.busy
          }
          onClick={reviewState.refreshReviews}
          className="rounded-lg border border-[#DCDDD7] p-2.5 text-[#1F483A] hover:bg-[#E8EEE5] disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              reviewState.refreshing
                ? "animate-spin"
                : ""
            }
          />
        </button>
      </div>

      {reviewState.loading ? (
        <div className="mt-5 h-20 animate-pulse rounded-xl bg-[#E8EEE5]" />
      ) : reviewState.error ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          {reviewState.error.message}
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            {
              label: "Products",
              value: reviewState.totalProducts,
            },
            {
              label: "To review",
              value: reviewState.eligibleCount,
            },
            {
              label: "Reviewed",
              value: reviewState.reviewedCount,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-[#F8F7F4] p-3 text-center sm:p-4"
            >
              <p className="text-xl font-semibold text-[#1F483A] sm:text-2xl">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-[#737D76]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// ORDER ACTIONS

function OrderActions({
  order,
  refreshOrder,
  online,
}) {
  function printReceipt() {
    window.print();
  }

  return (
    <section className={`${panelClass} no-print`}>
      <h2 className="mb-4 text-lg font-semibold text-[#1D392F]">
        What's next?
      </h2>

      <div className="flex flex-col gap-3">
        <Link
          to="/orders"
          className={primaryButton}
        >
          <Package size={18} />

          View my orders
        </Link>

        <Link
          to="/products"
          className={secondaryButton}
        >
          Continue shopping

          <ArrowRight size={18} />
        </Link>

        <button
          type="button"
          onClick={printReceipt}
          className={secondaryButton}
        >
          <Printer size={18} />

          Print order receipt
        </button>

        <button
          type="button"
          onClick={refreshOrder}
          disabled={!online}
          className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-[#737D76] transition hover:bg-[#F8F7F4] disabled:opacity-50"
        >
          <RefreshCw size={16} />

          Refresh order status
        </button>
      </div>

      {order.updatedAt && (
        <p className="mt-4 text-center text-xs text-[#737D76]">
          Last updated:{" "}
          {formatDateTime(
            order.updatedAt
          )}
        </p>
      )}
    </section>
  );
}

// LOADING STATE

function OrderConfirmationSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading order information"
      className="animate-pulse space-y-6"
    >
      <div className="rounded-2xl border border-[#DCDDD7] bg-white p-10">
        <div className="mx-auto h-24 w-24 rounded-full bg-[#E8EEE5]" />

        <div className="mx-auto mt-6 h-8 w-3/4 max-w-md rounded bg-[#E8EEE5]" />

        <div className="mx-auto mt-4 h-4 w-2/3 rounded bg-[#F0F1ED]" />

        <div className="mx-auto mt-6 h-28 max-w-md rounded-xl bg-[#F8F7F4]" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-56 rounded-2xl border border-[#DCDDD7] bg-white p-6"
          >
            <div className="h-6 w-1/2 rounded bg-[#E8EEE5]" />

            <div className="mt-6 h-4 w-full rounded bg-[#F0F1ED]" />

            <div className="mt-4 h-4 w-3/4 rounded bg-[#F0F1ED]" />

            <div className="mt-4 h-4 w-1/2 rounded bg-[#F0F1ED]" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ERROR STATE

function OrderError({
  error,
  online,
  onRetry,
  orderId,
  isDetails,
}) {
  const notFound =
    error?.code === "ORDER_NOT_FOUND" ||
    error?.status === 400;

  const unauthorized =
    error?.status === 401;

  const forbidden =
    error?.status === 403;

  const retryAvailable =
    !notFound &&
    !unauthorized &&
    !forbidden;

  const Icon =
    !online
      ? WifiOff
      : notFound
        ? Package
        : AlertCircle;

  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-2xl border border-[#DCDDD7] bg-white px-6 py-14 text-center sm:px-10"
    >
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EEE5] text-[#1F483A]">
        <Icon size={36} />
      </div>

      <h1 className="mt-6 text-2xl font-semibold text-[#1D392F]">
        {!online
          ? "You are offline"
          : notFound
            ? "Order not found"
            : unauthorized
              ? "Sign in required"
              : forbidden
                ? "Access unavailable"
                : "Unable to load your order"}
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-[#737D76]">
        {error?.message}
      </p>

      <div className="mt-7 flex flex-col gap-3">
        {retryAvailable && (
          <button
            type="button"
            disabled={!online}
            onClick={onRetry}
            className={primaryButton}
          >
            <RefreshCw size={17} />

            Try again
          </button>
        )}

        {unauthorized ? (
          <Link
            to="/login"
            state={{
              from:
                `${isDetails ? "/orders" : "/order-confirmation"}/${orderId}`,
            }}
            className={primaryButton}
          >
            Sign in
          </Link>
        ) : (
          <Link
            to="/orders"
            className={primaryButton}
          >
            View my orders
          </Link>
        )}

        <Link
          to="/products"
          className={secondaryButton}
        >
          Continue shopping

          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}

// PRINT STYLES

function ReceiptPrintStyles() {
  return (
    <style>
      {`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          html,
          body {
            background: white !important;
            color: black !important;
          }

          body * {
            visibility: hidden !important;
          }

          #order-receipt,
          #order-receipt * {
            visibility: visible !important;
          }

          #order-receipt {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          #order-receipt .no-print,
          #order-receipt .no-print * {
            display: none !important;
            visibility: hidden !important;
          }

          #order-receipt .receipt-grid {
            display: block !important;
          }

          #order-receipt .receipt-grid > div {
            width: 100% !important;
          }

          #order-receipt section {
            box-shadow: none !important;
            margin-bottom: 12px !important;
          }

          #order-receipt .receipt-item {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          #order-receipt .print-heading {
            display: block !important;
          }

          #order-receipt img {
            max-width: 70px !important;
            max-height: 70px !important;
          }
        }
      `}
    </style>
  );
}

// MAIN ORDER CONFIRMATION PAGE

export default function OrderConfirmation({
  isDetails = false,
}) {
  const { id } = useParams();
  const location = useLocation();

  const {
    order,

    loading,

    error,

    online,

    refreshOrder,
  } = useOrderConfirmation(id);

  const reviewState = useOrderReviews(
    id,
    order?.orderStatus
  );

  const [reviewModal, setReviewModal] =
    useState(null);

  useEffect(() => {
    setReviewModal(null);
  }, [id, reviewState.enabled]);

  function openReviewModal(modal) {
    reviewState.clearMutationError();

    setReviewModal(modal);
  }

  function closeReviewModal() {
    setReviewModal(null);
  }

  useEffect(() => {
    if (
      !order?._id ||
      !reviewState.enabled ||
      location.hash !== "#order-reviews"
    ) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      document
        .getElementById("order-reviews")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [
    order?._id,
    reviewState.enabled,
    location.hash,
  ]);

  // PAGE TITLE

  useEffect(() => {
    const previousTitle = document.title;

    document.title = order?.orderNumber
      ? `${order.orderNumber} | VELORA`
      : isDetails
        ? "Order details | VELORA"
        : "Order confirmation | VELORA";

    return () => {
      document.title = previousTitle;
    };
  }, [isDetails, order?.orderNumber]);

  return (
    <main className="min-h-screen bg-[#F8F7F4]">
      <ReceiptPrintStyles />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* BREADCRUMB */}

        <nav
          aria-label="Breadcrumb"
          className="no-print mb-8 flex flex-wrap items-center gap-2 text-sm text-[#737D76]"
        >
          <Link
            to="/shop"
            className="hover:text-[#1F483A]"
          >
            Home
          </Link>

          <ChevronRight size={14} />

          <Link
            to="/orders"
            className="hover:text-[#1F483A]"
          >
            My orders
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-[#1F483A]">
            {isDetails
              ? "Order details"
              : "Order confirmation"}
          </span>
        </nav>

        {/* OFFLINE NOTICE */}

        {!online && (
          <div
            role="alert"
            className="no-print mb-6 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
          >
            <WifiOff
              size={19}
              className="shrink-0"
            />

            You are offline. Reconnect to retrieve your latest order information.
          </div>
        )}

        {/* LOADING */}

        {loading ? (
          <OrderConfirmationSkeleton />
        ) : error || !order ? (
          <OrderError
            error={
              error || {
                status: 404,

                message:
                  "Order information is unavailable.",
              }
            }
            online={online}
            onRetry={refreshOrder}
            orderId={id}
            isDetails={isDetails}
          />
        ) : (
          <>
            {!isDetails && <CheckoutProgress />}

            <div id="order-receipt">
              {/* PRINT-ONLY HEADER */}

              <div className="print-heading mb-6 hidden">
                <h1 className="text-3xl font-bold">
                  VELORA
                </h1>

                <p className="mt-1 text-sm">
                  Furniture & Living
                </p>

                <h2 className="mt-5 text-xl font-semibold">
                  Order receipt
                </h2>

                <p className="mt-2 text-sm">
                  Order: {order.orderNumber}
                </p>

                <p className="text-sm">
                  Order date:{" "}
                  {formatDateTime(
                    order.createdAt
                  )}
                </p>
              </div>

              {/* CONFIRMATION */}

              <ConfirmationHeader
                order={order}
                isDetails={isDetails}
              />

              {/* ORDER PROGRESS */}

              <div className="no-print mb-6">
                <OrderProgress
                  order={order}
                />
              </div>

              {/* ORDER DETAILS */}

              <div className="receipt-grid grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                {/* LEFT COLUMN */}

                <div className="min-w-0 space-y-6">
                  <OrderReviewSummary
                    reviewState={reviewState}
                  />

                  <OrderSummary
                    order={order}
                    reviewState={reviewState}
                    onOpenReview={openReviewModal}
                  />

                  <DeliveryAddress
                    address={
                      order.deliveryAddress
                    }
                  />
                </div>

                {/* RIGHT COLUMN */}

                <div className="min-w-0 space-y-6">
                  <ShippingInformation
                    order={order}
                  />

                  <PaymentInformation
                    order={order}
                  />

                  <OrderActions
                    order={order}
                    refreshOrder={
                      refreshOrder
                    }
                    online={online}
                  />
                </div>
              </div>

              {/* FOOTER */}

              <div className="mt-8 rounded-xl border border-[#DCDDD7] bg-white p-5 text-center">
                <div className="flex items-center justify-center gap-2 text-[#1F483A]">
                  <Clock size={18} />

                  <p className="text-sm font-medium">
                    Thank you for choosing VELORA.
                  </p>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#737D76]">
                  Please keep your order number for future reference. This document confirms your order details and is not proof of payment unless payment is recorded as paid.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
      {reviewModal && reviewState.enabled && (
        <OrderReviewDialog
          modal={reviewModal}
          reviewState={reviewState}
          onClose={closeReviewModal}
        />
      )}
    </main>
  );
}
