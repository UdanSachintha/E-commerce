
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

import StatusBadge from "../StatusBadge";

import formatCurrency from
  "../../../utils/formatCurrency";

import formatDate, {
  formatTime,
} from "../../../utils/formatDate";

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "?"
  );
}

export default function RecentOrders({
  orders = [],
  limit = 5,
}) {
  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    )
    .slice(0, limit);

  return (
    <section className="min-w-0
      rounded-2xl border
      border-[#E2E7E2] bg-white">

      {/* Section header */}

      <div className="flex flex-wrap
        items-start justify-between
        gap-4 p-5 sm:p-6">

        <div>

          <h3 className="text-lg
            font-semibold text-heading">
            Recent Orders
          </h3>

          <p className="mt-1.5 text-xs
            text-muted sm:text-sm">
            Latest customer purchases
            from your store.
          </p>

        </div>

        <Link
          to="/admin/orders"
          className="inline-flex items-center
            gap-1.5 text-xs font-semibold
            text-primary hover:underline
            sm:text-sm"
        >
          View all orders

          <ArrowUpRight size={16} />
        </Link>

      </div>

      {recentOrders.length > 0 ? (
        <>

          {/* Responsive table */}

          <div className="w-full
            overflow-x-auto">

            <table className="w-full
              min-w-[850px]
              text-left text-sm">

              <thead className="border-y
                border-[#E2E7E2]
                bg-[#F8F9F7]">

                <tr>
                  {[
                    "Order ID",
                    "Customer",
                    "Date",
                    "Amount",
                    "Payment",
                    "Status",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="whitespace-nowrap
                        px-5 py-3.5 text-xs
                        font-semibold text-muted"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>

              </thead>

              <tbody className="divide-y
                divide-[#E2E7E2]">

                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors
                      hover:bg-[#F8F9F7]"
                  >

                    {/* Order ID */}

                    <td className="whitespace-nowrap
                      px-5 py-4">

                      <span className="text-xs
                        font-semibold text-primary">
                        #{order.id}
                      </span>

                      <p className="mt-1
                        text-[11px] text-muted">

                        {order.items}{" "}
                        {order.items === 1
                          ? "item"
                          : "items"}

                      </p>

                    </td>

                    {/* Customer */}

                    <td className="px-5 py-4">

                      <div className="flex
                        items-center gap-3">

                        <div className="flex
                          h-9 w-9 shrink-0
                          items-center justify-center
                          rounded-full bg-soft-green
                          text-xs font-semibold
                          text-primary">

                          {getInitials(
                            order.customer.name
                          )}

                        </div>

                        <div className="min-w-0">

                          <p className="whitespace-nowrap
                            text-xs font-medium
                            text-heading">

                            {order.customer.name}

                          </p>

                          <p className="mt-1
                            text-[11px] text-muted">

                            {order.customer.email}

                          </p>

                        </div>

                      </div>

                    </td>

                    {/* Date */}

                    <td className="whitespace-nowrap
                      px-5 py-4">

                      <p className="text-xs
                        font-medium text-heading">

                        {formatDate(order.createdAt)}

                      </p>

                      <p className="mt-1
                        text-[11px] text-muted">

                        {formatTime(order.createdAt)}

                      </p>

                    </td>

                    {/* Amount */}

                    <td className="whitespace-nowrap
                      px-5 py-4 text-xs
                      font-semibold text-heading">

                      {formatCurrency(order.total)}

                    </td>

                    {/* Payment status */}

                    <td className="px-5 py-4">

                      <StatusBadge
                        status={order.paymentStatus}
                      />

                    </td>

                    {/* Order status */}

                    <td className="px-5 py-4">

                      <StatusBadge
                        status={order.orderStatus}
                      />

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

          {/* Table footer */}

          <div className="flex flex-wrap
            items-center justify-between
            gap-3 border-t
            border-[#E2E7E2]
            px-5 py-4 sm:px-6">

            <p className="text-xs text-muted">

              Showing the latest{" "}
              {recentOrders.length} of{" "}
              {orders.length} sample orders

            </p>

            <Link
              to="/admin/orders"
              className="text-xs font-medium
                text-primary hover:underline"
            >
              Manage orders
            </Link>

          </div>

        </>
      ) : (

        /* Empty state */

        <div className="flex flex-col
          items-center justify-center
          px-6 py-14 text-center">

          <div className="flex h-14 w-14
            items-center justify-center
            rounded-full bg-soft-green
            text-primary">

            <ShoppingBag size={25} />

          </div>

          <h4 className="mt-4
            font-semibold text-heading">

            No orders yet

          </h4>

          <p className="mt-2 text-sm
            text-muted">

            Customer orders will appear here.

          </p>

        </div>

      )}

    </section>
  );
}
