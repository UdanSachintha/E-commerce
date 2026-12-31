import { Link } from "react-router-dom";

import {
  Wallet,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  ArrowRight,
  Star,
  Boxes,
  MessageSquare,
} from "lucide-react";

import useAnalytics from "../../analytics/hooks/useAnalytics";

import {
  getDashboard,
} from "../../analytics/services/analyticsApi";

import {
  AnalyticsHeader,
  AnalyticsState,
  StatCard,
  ChartPanel,
  RevenueChart,
  BreakdownChart,
  BestSellingTable,
  EmptyState,
  money,
  number,
  shortDate,
  panelClass,
} from "../../analytics/components/AnalyticsUI";

import {
  StatusBadge,
} from "../components/ManagementUI";

function RecentOrders({ orders = [] }) {
  return (
    <section className={panelClass}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-[#1D392F]">
          Recent Orders
        </h2>

        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1 text-sm font-medium text-[#1F483A]"
        >
          View All
          <ArrowRight size={15} />
        </Link>
      </div>

      {!orders.length ? (
        <EmptyState message="No orders in this period." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-[#F5F6F4] text-xs text-gray-500">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Date</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="p-3">
                    <p
                      title={order.orderNumber}
                      className="max-w-36 truncate font-medium"
                    >
                      {order.orderNumber}
                    </p>
                  </td>

                  <td className="p-3">
                    {order.customer?.fullName ||
                      "Unknown customer"}
                  </td>

                  <td className="p-3">
                    {shortDate(order.createdAt)}
                  </td>

                  <td className="p-3">
                    {money(order.total)}
                  </td>

                  <td className="p-3">
                    <StatusBadge
                      status={order.status}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function LowStockProducts({
  products = [],
}) {
  return (
    <section className={panelClass}>
      <div className="mb-5 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold text-[#1D392F]">
          <AlertTriangle
            size={18}
            className="text-amber-500"
          />

          Stock Alerts
        </h2>

        <Link
          to="/admin/inventory"
          className="text-sm font-medium text-[#1F483A]"
        >
          View Inventory
        </Link>
      </div>

      {!products.length ? (
        <EmptyState message="No active products require stock attention." />
      ) : (
        <div className="divide-y">
          {products.map((product) => (
            <div
              key={product._id}
              className="flex items-center justify-between gap-3 py-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                {product.primaryImage ? (
                  <img
                    src={product.primaryImage}
                    alt=""
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                ) : (
                  <div className="rounded-lg bg-gray-100 p-2">
                    <Package size={20} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {product.name}
                  </p>

                  <p className="text-xs text-gray-500">
                    {product.sku}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className={`font-semibold ${
                  product.stock === 0
                    ? "text-red-600"
                    : "text-amber-600"
                }`}>
                  {product.stock} left
                </p>

                <p className="text-xs text-gray-500">
                  Min: {product.lowStockThreshold}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function InventoryOverview({ inventory }) {
  const data = [
    {
      name: "In Stock",
      count: inventory.inStock,
    },
    {
      name: "Low Stock",
      count: inventory.lowStock,
    },
    {
      name: "Out of Stock",
      count: inventory.outOfStock,
    },
  ];

  return (
    <ChartPanel
      title="Inventory Overview"
      description="Current stock status across all products"
    >
      <BreakdownChart data={data} />

      <div className="grid grid-cols-2 gap-3 border-t pt-4">
        <div>
          <p className="text-xs text-gray-500">
            Total Stock Units
          </p>

          <p className="mt-1 font-semibold">
            {number(inventory.totalStock)}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">
            Inventory Cost Value
          </p>

          <p className="mt-1 break-words font-semibold">
            {money(inventory.inventoryValue)}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Products without cost prices contribute zero.
      </p>
    </ChartPanel>
  );
}

function ReviewOverview({ reviews }) {
  return (
    <section className={panelClass}>
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-[#1D392F]">
          Review Overview
        </h2>

        <Link
          to="/admin/reviews"
          className="text-sm text-[#1F483A]"
        >
          View Reviews
        </Link>
      </div>

      <div className="my-6 text-center">
        <div className="flex items-center justify-center gap-2">
          <Star
            size={30}
            className="fill-amber-400 text-amber-400"
          />

          <span className="text-4xl font-semibold text-[#1D392F]">
            {reviews.approved > 0
              ? reviews.averageRating.toFixed(1)
              : "—"}
          </span>

          <span className="text-gray-400">
            / 5
          </span>
        </div>

        <p className="mt-2 text-sm text-gray-500">
          Average approved rating
        </p>
      </div>

      <div className="space-y-4">
        {[
          ["Approved", reviews.approved, "bg-green-600"],
          ["Pending", reviews.pending, "bg-amber-500"],
          ["Rejected", reviews.rejected, "bg-red-500"],
        ].map(([label, count, color]) => (
          <div key={label}>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-gray-600">
                {label}
              </span>

              <span className="font-medium">
                {count}
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full ${color}`}
                style={{
                  width: `${
                    reviews.totalReviews
                      ? (count / reviews.totalReviews) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-t pt-4">
        <span className="flex items-center gap-2 text-sm text-gray-500">
          <MessageSquare size={16} />
          Total Reviews
        </span>

        <span className="font-semibold">
          {reviews.totalReviews}
        </span>
      </div>
    </section>
  );
}

function QuickActions() {
  const actions = [
    {
      label: "Add Product",
      description: "Create a catalogue product",
      path: "/admin/products/new",
      icon: Package,
    },
    {
      label: "Manage Inventory",
      description: "Update product stock",
      path: "/admin/inventory",
      icon: Boxes,
    },
    {
      label: "Manage Orders",
      description: "Review customer orders",
      path: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      label: "Sales Analytics",
      description: "View business performance",
      path: "/admin/analytics",
      icon: Wallet,
    },
  ];

  return (
    <section className={panelClass}>
      <h2 className="mb-5 font-semibold text-[#1D392F]">
        Quick Actions
      </h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map(
          ({
            label,
            description,
            path,
            icon: Icon,
          }) => (
            <Link
              key={path}
              to={path}
              className="flex items-center gap-3 rounded-lg border p-3 transition hover:border-[#1F483A] hover:bg-[#F5F6F4]"
            >
              <div className="rounded-lg bg-[#E8EEE5] p-3 text-[#1F483A]">
                <Icon size={20} />
              </div>

              <div className="flex-1">
                <p className="text-sm font-medium">
                  {label}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {description}
                </p>
              </div>

              <ArrowRight
                size={16}
                className="text-gray-400"
              />
            </Link>
          )
        )}
      </div>
    </section>
  );
}

export default function AdminDashboard() {
  const query = useAnalytics(getDashboard);

  const data = query.data;

  return (
    <div>
      <AnalyticsHeader
        title="Dashboard Overview"
        description="Monitor your store's live performance and operations."
        query={query}
      />

      <AnalyticsState query={query} />

      {!query.loading &&
        !query.error &&
        data && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              <StatCard
                label="Total Revenue"
                value={money(data.summary.revenue)}
                change={data.summary.revenueChange}
                icon={Wallet}
                description="Paid and delivered orders"
              />

              <StatCard
                label="Total Orders"
                value={number(data.summary.totalOrders)}
                change={data.summary.ordersChange}
                icon={ShoppingBag}
                description="Orders created in this period"
              />

              <StatCard
                label="Total Customers"
                value={number(data.summary.totalCustomers)}
                icon={Users}
                description={`${data.summary.newCustomers} new in this period`}
              />

              <StatCard
                label="Active Products"
                value={number(data.summary.activeProducts)}
                icon={Package}
                description="Current active catalogue"
              />
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <div className="min-w-0 xl:col-span-2">
                <ChartPanel
                  title="Revenue Overview"
                  description="Daily completed sales revenue"
                >
                  <RevenueChart
                    data={data.revenueTrend}
                  />
                </ChartPanel>
              </div>

              <ChartPanel
                title="Order Status"
                description="Orders created in the selected period"
              >
                <BreakdownChart
                  data={data.orderBreakdown}
                  nameKey="status"
                />
              </ChartPanel>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <InventoryOverview
                inventory={data.inventory}
              />

              <ReviewOverview
                reviews={data.reviews}
              />

              <LowStockProducts
                products={data.lowStockProducts}
              />
            </div>

            <RecentOrders
              orders={data.recentOrders}
            />

            <ChartPanel
              title="Best Selling Products"
              description="Top products ranked by completed units sold"
            >
              <BestSellingTable
                products={data.bestSellingProducts}
              />
            </ChartPanel>

            <QuickActions />
          </div>
        )}
    </div>
  );
}