import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  ShoppingBag,
  Package,
  PackageCheck,
  PackageX,
  Truck,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  RefreshCw,
  CalendarDays,
  Banknote,
  AlertCircle,
  SlidersHorizontal,
  ImageOff,
  Wallet,
  Star,
} from "lucide-react";

import useCustomerOrders, {
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  ORDER_SORT_OPTIONS,
  PAGE_SIZE_OPTIONS,
} from "../hooks/useCustomerOrders";

import formatCurrency from "../../../shared/utils/formatCurrency";

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-lg bg-[#1F483A] px-5 py-3 text-sm " +
  "font-medium text-white transition " +
  "hover:bg-[#17382D] disabled:cursor-not-allowed " +
  "disabled:opacity-50 focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 " +
  "focus-visible:outline-[#1F483A]";

const SECONDARY_BUTTON =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-lg border border-[#DCDDD7] bg-white " +
  "px-4 py-2.5 text-sm font-medium " +
  "text-[#1D392F] transition hover:bg-[#E8EEE5] " +
  "disabled:cursor-not-allowed disabled:opacity-40 " +
  "focus-visible:outline-2 focus-visible:outline-[#1F483A]";

const SELECT_CLASS =
  "w-full rounded-lg border border-[#DCDDD7] " +
  "bg-white px-3 py-3 text-sm text-[#1D392F] " +
  "outline-none focus:border-[#1F483A] " +
  "focus:ring-2 focus:ring-[#1F483A]/10";

const ORDER_STATUS_CONFIG = {
  pending: {
    label: "Pending",
    style: "bg-amber-50 text-amber-700",
  },

  confirmed: {
    label: "Confirmed",
    style: "bg-blue-50 text-blue-700",
  },

  processing: {
    label: "Processing",
    style: "bg-indigo-50 text-indigo-700",
  },

  shipped: {
    label: "Shipped",
    style: "bg-purple-50 text-purple-700",
  },

  delivered: {
    label: "Delivered",
    style: "bg-emerald-50 text-emerald-700",
  },

  cancelled: {
    label: "Cancelled",
    style: "bg-red-50 text-red-700",
  },

  returned: {
    label: "Returned",
    style: "bg-orange-50 text-orange-700",
  },
};

const PAYMENT_STATUS_CONFIG = {
  pending: {
    label: "Payment pending",
    style: "bg-amber-50 text-amber-700",
  },

  paid: {
    label: "Paid",
    style: "bg-emerald-50 text-emerald-700",
  },

  processing: {
    label: "Processing",
    style: "bg-blue-50 text-blue-700",
  },

  failed: {
    label: "Payment failed",
    style: "bg-red-50 text-red-700",
  },

  "partially-refunded": {
    label: "Partially refunded",
    style: "bg-orange-50 text-orange-700",
  },

  refunded: {
    label: "Refunded",
    style: "bg-slate-100 text-slate-700",
  },
};

function formatDate(value) {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(date);
}

function formatPaymentMethod(method) {
  const methods = {
    "cash-on-delivery": "Cash on Delivery",
    card: "Card payment",
    "bank-transfer": "Bank transfer",
  };

  return methods[method] || "Unknown payment method";
}

// Order and payment status badge.

function StatusBadge({
  status,
  type = "order",
}) {
  const config =
    type === "payment"
      ? PAYMENT_STATUS_CONFIG
      : ORDER_STATUS_CONFIG;

  const item = config[status] || {
    label: status || "Unknown",
    style: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={
        "inline-flex items-center gap-1.5 " +
        "rounded-full px-3 py-1.5 text-xs " +
        `font-medium ${item.style}`
      }
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-current"
        aria-hidden="true"
      />

      {item.label}
    </span>
  );
}

// Individual order summary card.

function SummaryCard({
  label,
  value,
  icon: Icon,
  active = false,
  onClick,
}) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-[#737D76]">
          {label}
        </p>

        <div className="rounded-xl bg-[#E8EEE5] p-2.5">
          <Icon
            size={20}
            className="text-[#1F483A]"
            aria-hidden="true"
          />
        </div>
      </div>

      <p className="mt-3 break-words text-2xl font-semibold text-[#1D392F]">
        {value}
      </p>
    </>
  );

  const className =
    "min-w-0 rounded-2xl border bg-white p-4 " +
    "text-left sm:p-5 transition " +
    (
      active
        ? "border-[#1F483A] ring-1 ring-[#1F483A]"
        : "border-[#DCDDD7]"
    );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={
          className +
          " hover:border-[#1F483A] hover:shadow-sm"
        }
      >
        {content}
      </button>
    );
  }

  return (
    <div className={className}>
      {content}
    </div>
  );
}

// Summary statistics section.

function OrderSummaryCards({
  summary,
  loading,
  error,
  selectedStatus,
  onStatusChange,
  onRetry,
}) {
  if (loading) {
    return (
      <div
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        aria-label="Loading order statistics"
      >
        {Array.from({ length: 4 }).map(
          (_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl border border-[#DCDDD7] bg-white p-5"
            >
              <div className="flex justify-between gap-3">
                <div className="h-4 w-20 rounded bg-gray-200" />

                <div className="h-10 w-10 rounded-xl bg-gray-100" />
              </div>

              <div className="mt-4 h-7 w-14 rounded bg-gray-200" />
            </div>
          )
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            size={20}
            className="shrink-0 text-red-600"
          />

          <div>
            <p className="font-medium text-red-800">
              Unable to load order statistics
            </p>

            <p className="mt-1 text-sm text-red-700">
              {error}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRetry}
          className={SECONDARY_BUTTON}
        >
          Retry statistics
        </button>
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  return (
    <section aria-label="Order statistics">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <SummaryCard
          label="Total orders"
          value={summary.totalOrders}
          icon={ShoppingBag}
          active={selectedStatus === "all"}
          onClick={() => onStatusChange("all")}
        />

        <SummaryCard
          label="Active orders"
          value={summary.activeOrders}
          icon={Truck}
        />

        <SummaryCard
          label="Delivered"
          value={summary.completedOrders}
          icon={PackageCheck}
          active={selectedStatus === "delivered"}
          onClick={() =>
            onStatusChange("delivered")
          }
        />

        <SummaryCard
          label="Cancelled"
          value={summary.cancelledOrders}
          icon={PackageX}
          active={selectedStatus === "cancelled"}
          onClick={() =>
            onStatusChange("cancelled")
          }
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-xl border border-[#DCDDD7] bg-white p-4">
          <div className="rounded-xl bg-[#E8EEE5] p-3">
            <Wallet
              size={22}
              className="text-[#1F483A]"
            />
          </div>

          <div className="min-w-0">
            <p className="text-sm text-[#737D76]">
              Total spent
            </p>

            <p className="break-words text-lg font-semibold text-[#1D392F]">
              {formatCurrency(summary.totalSpent)}
            </p>

            <p className="mt-1 text-xs text-[#737D76]">
              Recorded paid orders
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-[#DCDDD7] bg-white p-4">
          <div className="rounded-xl bg-amber-50 p-3">
            <Banknote
              size={22}
              className="text-amber-700"
            />
          </div>

          <div>
            <p className="text-sm text-[#737D76]">
              Pending payments
            </p>

            <p className="text-lg font-semibold text-[#1D392F]">
              {summary.pendingPaymentOrders}
            </p>

            <p className="mt-1 text-xs text-[#737D76]">
              Orders awaiting payment
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// Reusable filter select.

function FilterSelect({
  label,
  value,
  options,
  onChange,
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-medium text-[#737D76]">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className={SELECT_CLASS}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

// Search and filter controls.

function OrderFilters({ query }) {
  return (
    <section
      aria-label="Order search and filters"
      className="rounded-2xl border border-[#DCDDD7] bg-white p-4 sm:p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={18}
            className="text-[#1F483A]"
          />

          <h2 className="font-medium text-[#1D392F]">
            Find your orders
          </h2>
        </div>

        {(
          query.hasFilters ||
          query.filters.sort !== "newest" ||
          query.searchInput !== ""
        ) && (
          <button
            type="button"
            onClick={query.resetFilters}
            className="text-sm font-medium text-[#1F483A] hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="block min-w-0">
          <span className="mb-1.5 block text-xs font-medium text-[#737D76]">
            Search orders
          </span>

          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#737D76]"
            />

            <input
              type="search"
              value={query.searchInput}
              maxLength={100}
              onChange={(event) =>
                query.setSearchInput(
                  event.target.value
                )
              }
              placeholder="Order number, product or SKU"
              className={
                SELECT_CLASS +
                " pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
              }
            />

            {query.searchInput && (
              <button
                type="button"
                onClick={query.clearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737D76] hover:text-[#1F483A]"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </label>

        <FilterSelect
          label="Order status"
          value={query.filters.status}
          options={ORDER_STATUS_OPTIONS}
          onChange={query.setStatus}
        />

        <FilterSelect
          label="Payment status"
          value={query.filters.paymentStatus}
          options={PAYMENT_STATUS_OPTIONS}
          onChange={query.setPaymentStatus}
        />

        <FilterSelect
          label="Sort by"
          value={query.filters.sort}
          options={ORDER_SORT_OPTIONS}
          onChange={query.setSort}
        />
      </div>
    </section>
  );
}

// Historical order item image.

function OrderProductImage({
  image,
  name,
}) {
  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DCDDD7] bg-[#F8F7F4] sm:h-24 sm:w-24">
      <ImageOff
        size={24}
        className="text-[#737D76]"
        aria-hidden="true"
      />

      {image && (
        <img
          key={image}
          src={image}
          alt={name || "Order product"}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display =
              "none";
          }}
        />
      )}
    </div>
  );
}

// Historical order item preview.

function OrderItemPreview({ item }) {
  return (
    <div className="flex items-center gap-4">
      <OrderProductImage
        image={item.image}
        name={item.name}
      />

      <div className="min-w-0 flex-1">
        <h3 className="break-words text-sm font-semibold text-[#1D392F] sm:text-base">
          {item.name}
        </h3>

        {item.sku && (
          <p className="mt-1 text-xs text-[#737D76]">
            SKU: {item.sku}
          </p>
        )}

        <p className="mt-1 text-sm text-[#737D76]">
          Quantity: {item.quantity}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#1F483A]">
            {formatCurrency(item.unitPrice)}
          </span>

          {item.price > item.unitPrice && (
            <span className="text-xs text-[#737D76] line-through">
              {formatCurrency(item.price)}
            </span>
          )}
        </div>
      </div>

      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-xs text-[#737D76]">
          Item subtotal
        </p>

        <p className="mt-1 text-sm font-semibold text-[#1D392F]">
          {formatCurrency(item.subtotal)}
        </p>
      </div>
    </div>
  );
}

// Individual customer order card.

function OrderCard({
  order,
  returnTo,
}) {
  const items = order.items || [];

  const previewItems = items.slice(0, 2);

  const remainingItems = Math.max(
    0,
    items.length - previewItems.length
  );

  const payment = order.payment || {};

  const shipping = order.shipping || {};

  const isClosed = [
    "delivered",
    "cancelled",
    "returned",
  ].includes(order.orderStatus);

  const showEstimatedDelivery =
    !isClosed &&
    shipping.estimatedDeliveryDate;

  return (
    <article className="overflow-hidden rounded-2xl border border-[#DCDDD7] bg-white transition hover:shadow-sm">
      {/* Order header */}

      <div className="flex flex-col gap-4 border-b border-[#DCDDD7] bg-[#FAFAF8] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#737D76]">
            Order number
          </p>

          <h2 className="mt-1 break-all text-base font-semibold text-[#1D392F]">
            {order.orderNumber}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-xs text-[#737D76] sm:text-sm">
            <CalendarDays size={15} />

            Placed on {formatDate(order.createdAt)}
          </div>
        </div>

        <div className="self-start sm:self-center">
          <StatusBadge
            status={order.orderStatus}
          />
        </div>
      </div>

      {/* Order item previews */}

      <div className="space-y-4 p-4 sm:p-5">
        {previewItems.map((item, index) => (
          <OrderItemPreview
            key={
              item._id ||
              item.productId ||
              index
            }
            item={item}
          />
        ))}

        {remainingItems > 0 && (
          <p className="rounded-lg bg-[#F8F7F4] px-4 py-3 text-sm text-[#737D76]">
            + {remainingItems} more{" "}
            {remainingItems === 1
              ? "product"
              : "products"}
          </p>
        )}

        {items.length === 0 && (
          <p className="text-sm text-[#737D76]">
            No product information available.
          </p>
        )}
      </div>

      {/* Delivery information */}

      {showEstimatedDelivery && (
        <div className="mx-4 mb-4 flex items-center gap-3 rounded-xl bg-[#E8EEE5] p-3 sm:mx-5">
          <Truck
            size={20}
            className="shrink-0 text-[#1F483A]"
          />

          <div>
            <p className="text-xs text-[#737D76]">
              Estimated delivery
            </p>

            <p className="text-sm font-medium text-[#1D392F]">
              {formatDate(
                shipping.estimatedDeliveryDate
              )}
            </p>
          </div>
        </div>
      )}

      {order.orderStatus === "delivered" &&
        shipping.deliveredAt && (
          <div className="mx-4 mb-4 flex items-center gap-3 rounded-xl bg-emerald-50 p-3 sm:mx-5">
            <PackageCheck
              size={20}
              className="shrink-0 text-emerald-700"
            />

            <div>
              <p className="text-xs text-emerald-700">
                Delivered on
              </p>

              <p className="text-sm font-medium text-emerald-800">
                {formatDate(
                  shipping.deliveredAt
                )}
              </p>
            </div>
          </div>
        )}

      {/* Payment and order total */}

      <div className="border-t border-[#DCDDD7] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Banknote
                size={18}
                className="text-[#1F483A]"
              />

              <p className="text-sm font-medium text-[#1D392F]">
                {formatPaymentMethod(
                  payment.method
                )}
              </p>
            </div>

            <div className="mt-2">
              <StatusBadge
                type="payment"
                status={payment.status}
              />
            </div>

            {payment.amountDue > 0 &&
              ![
                "cancelled",
                "returned",
              ].includes(order.orderStatus) && (
                <p className="mt-2 text-xs text-[#737D76]">
                  Amount due:{" "}
                  {formatCurrency(
                    payment.amountDue
                  )}
                </p>
              )}
          </div>

          <div className="text-right">
            <p className="text-xs text-[#737D76]">
              Order total
            </p>

            <p className="mt-1 text-lg font-semibold text-[#1F483A] sm:text-xl">
              {formatCurrency(
                order.totals.grandTotal
              )}
            </p>

            <p className="mt-1 text-xs text-[#737D76]">
              {order.totals.totalQuantity}{" "}
              {order.totals.totalQuantity === 1
                ? "item"
                : "items"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Link
            to={`/orders/${order._id}`}
            state={{ returnTo }}
            className={
              PRIMARY_BUTTON +
              " w-full sm:w-auto"
            }
          >
            View order details

            <ArrowRight size={17} />
          </Link>

          {order.orderStatus === "delivered" && (
            <Link
              to={`/orders/${order._id}#order-reviews`}
              state={{ returnTo }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#1F483A] px-4 py-2.5 text-sm font-medium text-[#1F483A] transition hover:bg-[#E8EEE5] sm:w-auto"
            >
              <Star size={16} />

              Review products
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

// Loading skeletons.

function OrderListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading orders"
      className="space-y-4"
    >
      {Array.from({ length: 3 }).map(
        (_, index) => (
          <div
            key={index}
            className="animate-pulse overflow-hidden rounded-2xl border border-[#DCDDD7] bg-white"
          >
            <div className="flex justify-between gap-4 border-b border-[#DCDDD7] bg-[#FAFAF8] p-5">
              <div className="space-y-3">
                <div className="h-3 w-24 rounded bg-gray-200" />

                <div className="h-5 w-40 rounded bg-gray-200" />

                <div className="h-3 w-28 rounded bg-gray-200" />
              </div>

              <div className="h-7 w-20 rounded-full bg-gray-200" />
            </div>

            <div className="flex items-center gap-4 p-5">
              <div className="h-24 w-24 shrink-0 rounded-xl bg-gray-200" />

              <div className="flex-1 space-y-3">
                <div className="h-4 w-3/4 rounded bg-gray-200" />

                <div className="h-3 w-1/3 rounded bg-gray-200" />

                <div className="h-4 w-1/2 rounded bg-gray-200" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-[#DCDDD7] p-5">
              <div className="space-y-3">
                <div className="h-4 w-24 rounded bg-gray-200" />

                <div className="h-3 w-20 rounded bg-gray-200" />
              </div>

              <div className="h-10 w-32 rounded-lg bg-gray-200" />
            </div>
          </div>
        )
      )}
    </div>
  );
}

// Empty order history or empty search results.

function EmptyOrders({
  hasFilters,
  onReset,
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#DCDDD7] bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EEE5]">
        {hasFilters ? (
          <Search
            size={34}
            className="text-[#1F483A]"
          />
        ) : (
          <ShoppingBag
            size={34}
            className="text-[#1F483A]"
          />
        )}
      </div>

      <h2 className="mt-6 text-xl font-semibold text-[#1D392F]">
        {hasFilters
          ? "No matching orders"
          : "No orders yet"}
      </h2>

      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#737D76]">
        {hasFilters
          ? "We couldn't find any orders matching your search or selected filters. Try changing your filters."
          : "Your order history will appear here once you make your first purchase. Discover furniture for your home."}
      </p>

      {hasFilters ? (
        <button
          type="button"
          onClick={onReset}
          className={PRIMARY_BUTTON + " mt-6"}
        >
          Clear filters
        </button>
      ) : (
        <Link
          to="/shop"
          className={PRIMARY_BUTTON + " mt-6"}
        >
          Start shopping

          <ArrowRight size={18} />
        </Link>
      )}
    </div>
  );
}

// Error and retry state.

function OrdersError({
  message,
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center"
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
        <AlertCircle
          size={30}
          className="text-red-600"
        />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-[#1D392F]">
        Unable to load orders
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm text-[#737D76]">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className={PRIMARY_BUTTON + " mt-5"}
      >
        <RefreshCw size={17} />

        Try again
      </button>
    </div>
  );
}

// Calculate visible pagination buttons.

function getPageNumbers(page, totalPages) {
  if (totalPages <= 5) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  if (page <= 3) {
    return [
      1,
      2,
      3,
      4,
      "end-ellipsis",
      totalPages,
    ];
  }

  if (page >= totalPages - 2) {
    return [
      1,
      "start-ellipsis",
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "start-ellipsis",
    page - 1,
    page,
    page + 1,
    "end-ellipsis",
    totalPages,
  ];
}

// Server-side pagination controls.

function OrderPagination({
  pagination,
  onPageChange,
  onLimitChange,
}) {
  const {
    page,
    limit,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  } = pagination;

  if (total === 0) {
    return null;
  }

  const start = (page - 1) * limit + 1;

  const end = Math.min(
    page * limit,
    total
  );

  const pageNumbers = getPageNumbers(
    page,
    totalPages
  );

  function changePage(nextPage) {
    onPageChange(nextPage);

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }

  return (
    <nav
      aria-label="Order pagination"
      className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#DCDDD7] bg-white p-4 xl:flex-row"
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <p className="text-sm text-[#737D76]">
          Showing {start}–{end} of {total} orders
        </p>

        <label className="flex items-center gap-2 text-sm text-[#737D76]">
          Per page

          <select
            value={limit}
            onChange={(event) =>
              onLimitChange(
                Number(event.target.value)
              )
            }
            className="rounded-lg border border-[#DCDDD7] bg-white px-2 py-2 text-sm text-[#1D392F]"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option
                key={size}
                value={size}
              >
                {size}
              </option>
            ))}
          </select>
        </label>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            disabled={!hasPreviousPage}
            onClick={() =>
              changePage(page - 1)
            }
            aria-label="Previous page"
            className={SECONDARY_BUTTON + " px-3"}
          >
            <ChevronLeft size={17} />
          </button>

          {pageNumbers.map((number) =>
            typeof number === "string" ? (
              <span
                key={number}
                className="px-1 text-[#737D76]"
              >
                …
              </span>
            ) : (
              <button
                key={number}
                type="button"
                onClick={() =>
                  changePage(number)
                }
                aria-label={`Page ${number}`}
                aria-current={
                  page === number
                    ? "page"
                    : undefined
                }
                className={
                  "flex h-10 min-w-10 items-center " +
                  "justify-center rounded-lg px-2 " +
                  "text-sm font-medium transition " +
                  (
                    page === number
                      ? "bg-[#1F483A] text-white"
                      : "border border-[#DCDDD7] text-[#1D392F] hover:bg-[#E8EEE5]"
                  )
                }
              >
                {number}
              </button>
            )
          )}

          <button
            type="button"
            disabled={!hasNextPage}
            onClick={() =>
              changePage(page + 1)
            }
            aria-label="Next page"
            className={SECONDARY_BUTTON + " px-3"}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      )}
    </nav>
  );
}

// Main customer orders page.

export default function Orders() {
  const query = useCustomerOrders();

  const location = useLocation();

  const returnTo =
    location.pathname + location.search;

  return (
    <main className="min-h-screen bg-[#F8F7F4]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Breadcrumb */}

        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#737D76]"
        >
          <Link
            to="/shop"
            className="hover:text-[#1F483A]"
          >
            Home
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-[#1F483A]">
            My Orders
          </span>
        </nav>

        {/* Page header */}

        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Package
                size={18}
                className="text-[#1F483A]"
              />

              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1F483A]">
                Your purchases
              </span>
            </div>

            <h1 className="font-serif text-3xl font-semibold text-[#1D392F] sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#737D76] sm:text-base">
              View, manage and track your furniture
              purchases.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={query.refreshAll}
              disabled={
                query.loading ||
                query.summaryLoading
              }
              className={SECONDARY_BUTTON}
            >
              <RefreshCw
                size={16}
                className={
                  query.loading ||
                  query.summaryLoading
                    ? "animate-spin"
                    : ""
                }
              />

              Refresh
            </button>

            <Link
              to="/shop"
              className={PRIMARY_BUTTON}
            >
              Continue shopping

              <ArrowRight size={17} />
            </Link>
          </div>
        </header>

        {/* Order statistics */}

        <OrderSummaryCards
          summary={query.summary}
          loading={query.summaryLoading}
          error={query.summaryError}
          selectedStatus={query.filters.status}
          onStatusChange={query.setStatus}
          onRetry={query.refreshSummary}
        />

        {/* Filters */}

        <div className="mt-8">
          <OrderFilters query={query} />
        </div>

        {/* Order history */}

        <section
          className="mt-8"
          aria-label="Order history"
          aria-busy={query.loading}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#1D392F]">
              Order history
            </h2>

            {!query.loading && !query.error && (
              <p
                aria-live="polite"
                className="text-sm text-[#737D76]"
              >
                {query.pagination.total}{" "}
                {query.pagination.total === 1
                  ? "order"
                  : "orders"}{" "}
                found
              </p>
            )}
          </div>

          {query.loading ? (
            <OrderListSkeleton />
          ) : query.error ? (
            <OrdersError
              message={query.error}
              onRetry={query.refreshOrders}
            />
          ) : query.orders.length === 0 ? (
            <EmptyOrders
              hasFilters={query.hasFilters}
              onReset={query.resetFilters}
            />
          ) : (
            <div className="space-y-5">
              {query.orders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  returnTo={returnTo}
                />
              ))}

              <OrderPagination
                pagination={query.pagination}
                onPageChange={query.setPage}
                onLimitChange={query.setLimit}
              />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}