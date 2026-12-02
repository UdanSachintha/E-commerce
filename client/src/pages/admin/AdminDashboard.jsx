import { Link } from "react-router-dom";
import { ChevronRight, ArrowUpRight, ShoppingBag, Package, TriangleAlert, PackageX, CircleCheck, Sparkles, Wallet, Users, Clock3, Warehouse } from "lucide-react";
import StatusBadge from "../../components/admin/StatusBadge";
import formatCurrency from "../../utils/formatCurrency";
import formatDate, { formatTime } from "../../utils/formatDate";
import { useState } from "react";
import { getStockStatus, getStockPercentage, getInventorySummary, getAttentionProducts } from "../../utils/inventoryUtils";
import AnalyticsOverview from "../../components/admin/AnalyticsCharts";
import useAuth from "../../hooks/useAuth";
import DashboardPeriodFilter from "../../components/admin/DashboardPeriodFilter";
import { adminInventory } from "../../data/adminInventoryData";
import { dashboardData, currentStoreData } from "../../data/adminDashboardData";
import StatCard from "../../components/admin/StatCard";
import { adminOrders } from "../../data/adminOrdersData";

const variants = {
  warning: "bg-amber-50 text-amber-600",

  danger: "bg-red-50 text-red-600",

  success: "bg-green-50 text-green-700",

  default: "bg-soft-green text-primary",
};
function StoreHealthCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "default",
  path,
}) {
  const iconClass =
    variants[variant] || variants.default;

  return (
    <Link
      to={path}
      className="group flex min-w-0
        items-start gap-4
        rounded-xl border
        border-[#E2E7E2]
        bg-white p-5
        transition-all
        hover:border-primary/30
        hover:shadow-sm"
    >

      <div className={`flex h-11 w-11
        shrink-0 items-center
        justify-center rounded-xl
        ${iconClass}`}>

        <Icon size={22} strokeWidth={1.8} />

      </div>

      <div className="min-w-0 flex-1">

        <p className="text-xs
          font-medium text-muted
          sm:text-sm">

          {title}

        </p>

        <p className="mt-1 text-2xl
          font-bold text-heading
          tabular-nums">

          {value}

        </p>

        <p className="mt-2 text-xs
          leading-5 text-muted">

          {description}

        </p>

      </div>

      <ChevronRight
        size={17}
        className="mt-1 shrink-0
          text-muted
          transition-transform
          group-hover:translate-x-1
          group-hover:text-primary"
      />

    </Link>
  );
}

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
function RecentOrders({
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

function LowStockProduct({
  product,
}) {
  const [imageError, setImageError] =
    useState(false);

  const status = getStockStatus(
    product.stock,
    product.lowStockThreshold
  );

  const percentage = getStockPercentage(
    product.stock,
    product.lowStockThreshold
  );

  const barColor =
    status === "Out of Stock"
      ? "bg-red-500"
      : status === "Low Stock"
      ? "bg-amber-500"
      : "bg-emerald-500";

  return (
    <div className="flex flex-wrap
      items-start gap-3 py-4
      sm:flex-nowrap sm:items-center">

      {/* Product image */}

      <div className="flex h-16 w-16
        shrink-0 items-center
        justify-center overflow-hidden
        rounded-xl bg-soft-green">

        {product.image && !imageError ? (

          <img
            src={product.image}
            alt={product.name}
            onError={() => setImageError(true)}
            className="h-full w-full
              object-cover"
          />

        ) : (

          <Package
            size={25}
            className="text-primary"
          />

        )}

      </div>

      {/* Product information */}

      <div className="min-w-0
        flex-1 basis-[120px]">

        <p className="text-sm
          font-semibold text-heading">

          {product.name}

        </p>

        <p className="mt-1 text-[11px]
          text-muted">

          {product.sku} · {product.category}

        </p>

        {/* Stock progress bar */}

        <div
          role="progressbar"
          aria-label={`${product.name} stock relative to threshold`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percentage)}
          aria-valuetext={`${product.stock} units, threshold ${product.lowStockThreshold}`}
          className="mt-3 h-1.5
            overflow-hidden rounded-full
            bg-[#E8E5DC]"
        >

          <div
            className={`h-full rounded-full
              transition-all duration-300
              ${barColor}`}
            style={{
              width: `${percentage}%`,
            }}
          />

        </div>

        <p className="mt-1.5
          text-[11px] text-muted">

          {product.stock} units / threshold{" "}
          {product.lowStockThreshold}

        </p>

      </div>

      {/* Stock status */}

      <div className="shrink-0
        text-right">

        <StatusBadge status={status} />

        <p
          className={`mt-2 text-xs
            font-semibold ${
              product.stock === 0
                ? "text-red-600"
                : "text-amber-600"
            }`}
        >

          {product.stock === 0
            ? "Restock required"
            : `${product.stock} units left`}

        </p>

      </div>

    </div>
  );
}

function LowStockOverview({
  products = [],
  limit = 5,
}) {
  const summary =
    getInventorySummary(products);

  const attentionProducts =
    getAttentionProducts(products);

  const visibleProducts =
    attentionProducts.slice(0, limit);

  return (
    <section className="min-w-0
      rounded-2xl border
      border-[#E2E7E2] bg-white
      p-5 sm:p-6">

      {/* Section header */}

      <div className="flex flex-wrap
        items-start justify-between
        gap-4">

        <div>

          <h3 className="text-lg
            font-semibold text-heading">

            Low Stock Overview

          </h3>

          <p className="mt-1.5 text-xs
            text-muted sm:text-sm">

            Products requiring inventory
            attention.

          </p>

        </div>

        <Link
          to="/admin/inventory"
          className="inline-flex items-center
            gap-1.5 text-xs font-semibold
            text-primary hover:underline
            sm:text-sm"
        >

          View inventory

          <ArrowUpRight size={16} />

        </Link>

      </div>

      {/* Inventory summary cards */}

      <div className="mt-6 grid
        grid-cols-2 gap-3">

        {/* Low stock */}

        <div className="rounded-xl
          border border-amber-100
          bg-amber-50 p-3 sm:p-4">

          <div className="flex
            items-center gap-2">

            <TriangleAlert
              size={17}
              className="shrink-0
                text-amber-600"
            />

            <p className="text-xs
              font-medium text-amber-700">

              Low Stock

            </p>

          </div>

          <p className="mt-3 text-2xl
            font-bold text-amber-700">

            {summary.lowStock}

          </p>

          <p className="mt-1 text-[11px]
            text-amber-700">

            Products running low

          </p>

        </div>

        {/* Out of stock */}

        <div className="rounded-xl
          border border-red-100
          bg-red-50 p-3 sm:p-4">

          <div className="flex
            items-center gap-2">

            <PackageX
              size={17}
              className="shrink-0
                text-red-600"
            />

            <p className="text-xs
              font-medium text-red-700">

              Out of Stock

            </p>

          </div>

          <p className="mt-3 text-2xl
            font-bold text-red-700">

            {summary.outOfStock}

          </p>

          <p className="mt-1 text-[11px]
            text-red-700">

            Products unavailable

          </p>

        </div>

      </div>

      {/* Products requiring attention */}

      {visibleProducts.length > 0 ? (

        <div className="mt-5">

          <div className="divide-y
            divide-[#E2E7E2]">

            {visibleProducts.map((product) => (

              <LowStockProduct
                key={product.id}
                product={product}
              />

            ))}

          </div>

          <div className="mt-3 flex
            flex-wrap items-center
            justify-between gap-3
            border-t border-[#E2E7E2]
            pt-4">

            <p className="text-xs text-muted">

              Showing {visibleProducts.length} of{" "}
              {attentionProducts.length} products
              requiring attention

            </p>

            <Link
              to="/admin/inventory"
              className="text-xs font-medium
                text-primary hover:underline"
            >

              Manage inventory

            </Link>

          </div>

        </div>

      ) : (

        /* Healthy inventory state */

        <div className="flex flex-col
          items-center justify-center
          py-12 text-center">

          <div className="flex h-14 w-14
            items-center justify-center
            rounded-full bg-emerald-50
            text-emerald-600">

            <CircleCheck size={26} />

          </div>

          <h4 className="mt-4
            font-semibold text-heading">

            {products.length === 0
              ? "No inventory records"
              : "Inventory looks healthy"}

          </h4>

          <p className="mt-2
            text-sm text-muted">

            {products.length === 0
              ? "Inventory records will appear here."
              : "All products have sufficient stock."}

          </p>

        </div>

      )}

    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const [period, setPeriod] =
    useState("30");

  const selectedData =
    dashboardData[period] ||
    dashboardData["30"];

  const firstName =
    user?.fullName
      ?.trim()
      .split(/\s+/)[0] || "Administrator";

  const inventorySummary =
  getInventorySummary(adminInventory);

  return (
    <div className="w-full
      space-y-8 lg:space-y-10">

      {/* Page heading */}

      <section>

        <p className="text-xs
          font-semibold uppercase
          tracking-[0.2em]
          text-primary">

          Store Overview

        </p>

        <h1 className="mt-3
          text-3xl font-bold
          tracking-tight text-heading
          sm:text-4xl">

          Dashboard Overview

        </h1>

        <p className="mt-3 text-sm
          leading-6 text-muted
          sm:text-base">

          Welcome back, {firstName}.
          Here's what's happening
          with your VELORA store.

        </p>

      </section>

      {/* Welcome banner */}

      <DashboardWelcome />

      {/* Business overview */}

      <section>

        <div className="mb-5 flex
          flex-col gap-4
          sm:flex-row sm:items-center
          sm:justify-between">

          <div>

            <h2 className="text-xl
              font-semibold text-heading">

              Business Overview

            </h2>

            <p className="mt-1.5
              text-sm text-muted">

              Monitor your key
              performance indicators.

            </p>

          </div>

          <DashboardPeriodFilter
            value={period}
            onChange={setPeriod}
          />

        </div>

        <DashboardStats
          data={selectedData}
          storeData={currentStoreData}
        />

      </section>

      {/* Operational overview */}

      <StoreHealth
        data={selectedData}
        storeData={currentStoreData}
      />


{/* Sales analytics */}

<section>

  <div className="mb-5 flex
    flex-wrap items-center
    justify-between gap-4">

    <div>

      <h2 className="text-xl
        font-semibold text-heading">

        Sales Analytics

      </h2>

      <p className="mt-1.5
        text-sm text-muted">

        Explore sales trends and
        business performance.

      </p>

    </div>

    <Link
      to="/admin/analytics"
      className="inline-flex items-center
        gap-2 rounded-lg
        border border-[#E2E7E2]
        bg-white px-4 py-2.5
        text-xs font-medium
        text-primary transition-colors
        hover:bg-soft-green
        sm:text-sm"
    >

      View Full Analytics

      <ArrowUpRight size={16} />

    </Link>

  </div>

  <AnalyticsOverview period={period} />

</section>

<StoreOperations />
      {/* Quick management modules */}

      <QuickManagement />

      {/* Temporary demo data notice */}

      <div className="rounded-lg
        border border-[#E2E7E2]
        bg-white px-4 py-3
        text-xs text-muted">

        Dashboard statistics currently
        display demonstration data.
        Live business statistics will
        be available after backend
        integration.

      </div>

    </div>
  );
}
function DashboardWelcome() {
  const { user } = useAuth();

  const firstName =
    user?.fullName
      ?.trim()
      .split(/\s+/)[0] || "Administrator";

  return (
    <section className="relative
      overflow-hidden rounded-2xl
      bg-[#17382E] px-6 py-8
      text-white sm:px-8 lg:px-10">

      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="pointer-events-none
          absolute -right-20 -top-32
          h-80 w-80 rounded-full
          bg-white/[0.05]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none
          absolute -bottom-40 right-24
          h-72 w-72 rounded-full
          bg-white/[0.05]"
      />

      <div className="relative z-10
        flex flex-col gap-6
        xl:flex-row xl:items-center
        xl:justify-between">

        <div className="max-w-2xl">

          <div className="mb-4 flex
            items-center gap-2
            text-xs font-medium
            uppercase tracking-[0.2em]
            text-[#B6CFC0]">

            <Sparkles size={16} />

            VELORA Management

          </div>

          <h2 className="font-serif
            text-3xl leading-tight
            sm:text-4xl">

            Manage your store.
            Grow your business.

          </h2>

          <p className="mt-4 max-w-xl
            text-sm leading-7
            text-[#C4D6CB] sm:text-base">

            Welcome back, {firstName}.
            Monitor your business performance,
            manage your products and create
            exceptional customer experiences.

          </p>

        </div>

        <Link
          to="/admin/products"
          className="inline-flex w-fit
            shrink-0 items-center
            justify-center gap-2
            rounded-lg bg-white
            px-5 py-3.5 text-sm
            font-semibold text-primary
            transition-colors
            hover:bg-[#E8EEE5]"
        >

          Manage Products

          <ArrowUpRight size={18} />

        </Link>

      </div>

    </section>
  );
}

const numberFormatter =
  new Intl.NumberFormat("en-LK");
function DashboardStats({
  data,
  storeData,
}) {
  const statistics = [
    {
      title: "Total Revenue",
      value: formatCurrency(
        data.revenue.value
      ),
      icon: Wallet,
      growth: data.revenue.growth,
      path: "/admin/analytics",
    },

    {
      title: "Total Orders",
      value: numberFormatter.format(
        data.orders.value
      ),
      icon: ShoppingBag,
      growth: data.orders.growth,
      path: "/admin/orders",
    },

    {
      title: "Total Products",
      value: numberFormatter.format(
        storeData.totalProducts
      ),
      icon: Package,
      growth: null,
      description: "Current catalogue",
      path: "/admin/products",
    },

    {
      title: "Total Customers",
      value: numberFormatter.format(
        data.customers.value
      ),
      icon: Users,
      growth: data.customers.growth,
      path: "/admin/customers",
    },
  ];

  return (
    <div className="grid grid-cols-1
      gap-4 sm:grid-cols-2
      xl:grid-cols-4">

      {statistics.map((stat, index) => (
        <StatCard
          key={stat.title}
          {...stat}
          index={index}
        />
      ))}

    </div>
  );
}
function StoreHealth({
  data,
  storeData,
}) {
  const healthItems = [
    {
      title: "Pending Orders",
      value: storeData.pendingOrders,
      description: "Awaiting processing",
      icon: Clock3,
      variant: "warning",
      path: "/admin/orders",
    },

    {
      title: "Low Stock Products",
      value: storeData.lowStockProducts,
      description: "Require restocking",
      icon: TriangleAlert,
      variant: "warning",
      path: "/admin/inventory",
    },

    {
      title: "Out of Stock",
      value: storeData.outOfStockProducts,
      description: "Currently unavailable",
      icon: PackageX,
      variant: "danger",
      path: "/admin/inventory",
    },

    {
      title: "Completed Orders",
      value: data.completedOrders,
      description: "During selected period",
      icon: CircleCheck,
      variant: "success",
      path: "/admin/orders",
    },
  ];

  return (
    <section>

      <div className="mb-5">

        <h2 className="text-xl
          font-semibold text-heading">

          Store Health

        </h2>

        <p className="mt-1.5 text-sm
          text-muted">

          Monitor operational activities
          and areas requiring attention.

        </p>

      </div>

      <div className="grid grid-cols-1
        gap-4 sm:grid-cols-2
        xl:grid-cols-4">

        {healthItems.map((item) => (
          <StoreHealthCard
            key={item.title}
            {...item}
          />
        ))}

      </div>

    </section>
  );
}

const managementItems = [
  {
    title: "Products",
    description:
      "Manage your product catalogue.",
    icon: Package,
    path: "/admin/products",
  },

  {
    title: "Orders",
    description:
      "Track and manage customer orders.",
    icon: ShoppingBag,
    path: "/admin/orders",
  },

  {
    title: "Inventory",
    description:
      "Monitor stock and availability.",
    icon: Warehouse,
    path: "/admin/inventory",
  },

  {
    title: "Customers",
    description:
      "Manage customer accounts.",
    icon: Users,
    path: "/admin/customers",
  },
];
function QuickManagement() {
  return (
    <section>

      <div className="mb-5">

        <h2 className="text-xl
          font-semibold text-heading">

          Quick Management

        </h2>

        <p className="mt-1.5 text-sm
          text-muted">

          Access your frequently used
          management modules.

        </p>

      </div>

      <div className="grid grid-cols-1
        gap-4 sm:grid-cols-2
        xl:grid-cols-4">

        {managementItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              to={item.path}
              className="group rounded-2xl
                border border-[#E2E7E2]
                bg-white p-5
                transition-all
                hover:-translate-y-0.5
                hover:border-primary/30
                hover:shadow-md"
            >

              <div className="flex
                items-center
                justify-between">

                <div className="flex
                  h-12 w-12
                  items-center
                  justify-center
                  rounded-xl bg-soft-green
                  text-primary">

                  <Icon size={24} />

                </div>

                <ArrowUpRight
                  size={18}
                  className="text-muted
                    transition-colors
                    group-hover:text-primary"
                />

              </div>

              <h3 className="mt-5
                font-semibold
                text-heading">

                {item.title}

              </h3>

              <p className="mt-2
                text-xs leading-6
                text-muted">

                {item.description}

              </p>

            </Link>
          );
        })}

      </div>

    </section>
  );
}
function StoreOperations() {
  return (
    <section className="min-w-0
      space-y-5">

      {/* Section heading */}

      <div>

        <h2 className="text-xl
          font-semibold text-heading">

          Store Operations

        </h2>

        <p className="mt-1.5
          text-sm text-muted">

          Monitor recent customer activity
          and inventory availability.

        </p>

      </div>

      {/* Recent orders */}

      <RecentOrders
        orders={adminOrders}
        limit={5}
      />

      {/* Inventory overview */}

      <LowStockOverview
        products={adminInventory}
        limit={5}
      />

    </section>
  );
}
