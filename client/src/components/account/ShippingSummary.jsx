import {
  Truck,
  MapPin,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Gift,
  LoaderCircle,
  Clock,
} from "lucide-react";

import { Link } from "react-router-dom";

// FORMAT CURRENCY

function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString(
    "en-LK",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

// FORMAT DELIVERY DATE

function formatDeliveryDate(value) {
  if (!value) return "Unavailable";

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(
    new Date(`${value}T00:00:00Z`)
  );
}

// COMMON STYLES

const panelClass =
  "rounded-xl border border-[#DCDDD7] " +
  "bg-white p-5 sm:p-6";

const buttonClass =
  "inline-flex items-center justify-center " +
  "gap-2 rounded-lg border border-[#DCDDD7] " +
  "px-4 py-2.5 text-sm font-medium " +
  "text-[#1F483A] transition " +
  "hover:bg-[#E8EEE5] disabled:opacity-50";

// SUMMARY ROW

function SummaryRow({
  label,
  value,
  positive = false,
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-[#737D76]">
        {label}
      </span>

      <span
        className={`text-right font-medium ${
          positive
            ? "text-green-700"
            : "text-[#1D392F]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// FREE DELIVERY PROGRESS

function FreeDeliveryProgress({
  shipping,
  subtotal,
}) {
  if (!shipping.freeDeliveryEnabled) {
    return null;
  }

  if (shipping.isFreeDelivery) {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-[#E8EEE5] p-4 text-[#1F483A]">
        <Gift
          size={23}
          className="shrink-0"
        />

        <div>
          <p className="text-sm font-semibold">
            You have unlocked free delivery!
          </p>

          {shipping.shippingSavings > 0 && (
            <p className="mt-1 text-xs">
              You saved{" "}
              {money(
                shipping.shippingSavings
              )}{" "}
              on delivery.
            </p>
          )}
        </div>
      </div>
    );
  }

  const threshold =
    shipping.freeDeliveryThreshold;

  const progress =
    threshold > 0
      ? Math.min(
          100,
          (subtotal / threshold) * 100
        )
      : 100;

  return (
    <div className="space-y-3 rounded-lg bg-[#F8F7F4] p-4">
      <div className="flex items-start gap-2">
        <Gift
          size={19}
          className="shrink-0 text-[#1F483A]"
        />

        <p className="text-sm leading-relaxed text-[#737D76]">
          Add{" "}

          <span className="font-semibold text-[#1F483A]">
            {money(
              shipping.remainingForFreeDelivery
            )}
          </span>{" "}

          more to qualify for free delivery.
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Free delivery progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        className="h-2 overflow-hidden rounded-full bg-[#DCDDD7]"
      >
        <div
          className="h-full rounded-full bg-[#1F483A] transition-all duration-500"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>

      <div className="flex justify-between text-xs text-[#737D76]">
        <span>{money(subtotal)}</span>

        <span>{money(threshold)}</span>
      </div>
    </div>
  );
}

// MAIN COMPONENT

export default function ShippingSummary({
  addressId,
  shippingState,
}) {
  const {
    quote,
    loading,
    error,
    errorCode,
    issues,
    isExpired,
    refresh,
  } = shippingState;

  // NO ADDRESS SELECTED

  if (!addressId) {
    return (
      <section className={panelClass}>
        <div className="flex items-center gap-3">
          <Truck
            size={23}
            className="text-[#1F483A]"
          />

          <h2 className="text-lg font-semibold text-[#1D392F]">
            Delivery Information
          </h2>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#737D76]">
          Select a delivery address to
          calculate shipping charges and
          your estimated delivery date.
        </p>
      </section>
    );
  }

  // LOADING STATE

  if (loading) {
    return (
      <section
        className={`${panelClass} space-y-5`}
        role="status"
      >
        <div className="flex items-center gap-3">
          <LoaderCircle
            size={22}
            className="animate-spin text-[#1F483A]"
          />

          <p className="text-sm font-medium text-[#1D392F]">
            Calculating delivery...
          </p>
        </div>

        <div className="animate-pulse space-y-4">
          <div className="h-20 rounded-lg bg-gray-100" />

          <div className="h-4 w-3/4 rounded bg-gray-100" />

          <div className="h-4 w-full rounded bg-gray-100" />

          <div className="h-4 w-2/3 rounded bg-gray-100" />
        </div>
      </section>
    );
  }

  // ERROR STATE

  if (error) {
    return (
      <section
        className={panelClass}
        role="alert"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            size={23}
            className="shrink-0 text-red-600"
          />

          <div>
            <h2 className="font-semibold text-[#1D392F]">
              Unable to calculate delivery
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#737D76]">
              {error}
            </p>
          </div>
        </div>

        {issues.length > 0 && (
          <div className="mt-4 space-y-2 rounded-lg bg-red-50 p-4">
            {issues.map((issue, index) => (
              <p
                key={`${issue.productId}-${index}`}
                className="text-sm text-red-700"
              >
                {issue.message}
              </p>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={refresh}
            className={buttonClass}
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          {[
            "CART_EMPTY",
            "CART_VALIDATION_FAILED",
          ].includes(errorCode) && (
            <Link
              to="/cart"
              className={buttonClass}
            >
              Return to Cart
            </Link>
          )}

          {[
            "ADDRESS_NOT_FOUND",
            "INVALID_DELIVERY_LOCATION",
            "INCOMPLETE_ADDRESS",
            "UNSUPPORTED_COUNTRY",
          ].includes(errorCode) && (
            <Link
              to="/account"
              className={buttonClass}
            >
              Manage Addresses
            </Link>
          )}
        </div>
      </section>
    );
  }

  if (!quote) {
    return null;
  }

  const {
    shipping,
    totals,
    items,
    totalQuantity,
  } = quote;

  return (
    <div className="space-y-5">
      {/* EXPIRED QUOTE */}

      {isExpired && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4"
        >
          <div className="flex items-start gap-3">
            <Clock
              size={21}
              className="shrink-0 text-amber-700"
            />

            <div>
              <p className="text-sm font-semibold text-amber-800">
                Shipping quote expired
              </p>

              <p className="mt-1 text-xs text-amber-700">
                Refresh to verify current
                prices, stock and delivery charges.
              </p>

              <button
                type="button"
                onClick={refresh}
                className="mt-3 text-sm font-medium text-amber-800 underline"
              >
                Refresh Quote
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELIVERY METHOD */}

      <section className={panelClass}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#1D392F]">
            Delivery Method
          </h2>

          <button
            type="button"
            onClick={refresh}
            aria-label="Refresh shipping quote"
            title="Refresh shipping quote"
            className="rounded-lg p-2 text-[#1F483A] hover:bg-[#E8EEE5]"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        <div className="rounded-xl border border-[#1F483A] bg-[#F5F8F4] p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-[#E8EEE5] p-3">
              <Truck
                size={25}
                className="text-[#1F483A]"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-[#1D392F]">
                {shipping.methodName}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-[#737D76]">
                Estimated delivery within{" "}
                {shipping.estimatedDeliveryDays}{" "}
                days
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm font-semibold text-[#1F483A]">
                {shipping.isFreeDelivery
                  ? "FREE"
                  : money(
                      shipping.shippingCharge
                    )}
              </p>

              {shipping.shippingSavings > 0 && (
                <p className="mt-1 text-xs text-[#737D76] line-through">
                  {money(
                    shipping.standardCharge
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#DCDDD7] pt-3">
            <CheckCircle2
              size={16}
              className="text-[#1F483A]"
            />

            <span className="text-xs font-medium text-[#1F483A]">
              Delivery available
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex items-start gap-3">
            <MapPin
              size={20}
              className="mt-0.5 shrink-0 text-[#1F483A]"
            />

            <div>
              <p className="text-sm font-medium text-[#1D392F]">
                Delivering to{" "}
                {shipping.destination.label}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-[#737D76]">
                {shipping.destination.city},{" "}
                {shipping.destination.district},{" "}
                {shipping.destination.province}{" "}
                Province, Sri Lanka
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarDays
              size={20}
              className="mt-0.5 shrink-0 text-[#1F483A]"
            />

            <div>
              <p className="text-sm font-medium text-[#1D392F]">
                Estimated Delivery
              </p>

              <p className="mt-1 text-sm text-[#737D76]">
                {formatDeliveryDate(
                  shipping.estimatedDeliveryDate
                )}
              </p>

              <p className="mt-1 text-xs text-[#737D76]">
                Delivery dates are estimates.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <FreeDeliveryProgress
            shipping={shipping}
            subtotal={totals.subtotal}
          />
        </div>
      </section>

      {/* ORDER SUMMARY */}

      <section className={panelClass}>
        <h2 className="mb-5 text-lg font-semibold text-[#1D392F]">
          Order Summary
        </h2>

        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center gap-3"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F8F7F4]">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#737D76]">
                    No image
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#1D392F]">
                  {item.name}
                </p>

                <p className="mt-1 text-xs text-[#737D76]">
                  Qty: {item.quantity}
                </p>
              </div>

              <p className="text-right text-sm font-medium text-[#1D392F]">
                {money(item.subtotal)}
              </p>
            </div>
          ))}
        </div>

        <div className="my-5 border-t border-[#DCDDD7]" />

        <div className="space-y-3">
          <SummaryRow
            label={`Original subtotal (${totalQuantity} items)`}
            value={money(
              totals.originalSubtotal
            )}
          />

          {totals.productDiscount > 0 && (
            <SummaryRow
              label="Product discounts"
              value={`- ${money(
                totals.productDiscount
              )}`}
              positive
            />
          )}

          <SummaryRow
            label="Subtotal"
            value={money(totals.subtotal)}
          />

          <SummaryRow
            label="Delivery charge"
            value={
              shipping.isFreeDelivery
                ? "FREE"
                : money(
                    totals.shippingCharge
                  )
            }
            positive={
              shipping.isFreeDelivery
            }
          />

          {totals.couponDiscount > 0 && (
            <SummaryRow
              label="Coupon discount"
              value={`- ${money(
                totals.couponDiscount
              )}`}
              positive
            />
          )}

          {totals.tax > 0 && (
            <SummaryRow
              label="Tax"
              value={money(totals.tax)}
            />
          )}
        </div>

        <div className="my-5 border-t border-[#DCDDD7]" />

        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold text-[#1D392F]">
            Grand Total
          </span>

          <span className="text-xl font-bold text-[#1F483A] sm:text-2xl">
            {money(totals.grandTotal)}
          </span>
        </div>

        <p className="mt-3 text-right text-xs text-[#737D76]">
          All prices are in LKR.
        </p>
      </section>
    </div>
  );
}