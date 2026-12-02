import { Link } from "react-router-dom";

import { ArrowUpRight } from "lucide-react";

import AnalyticsOverview from
  "../../components/admin/analytics/AnalyticsOverview";

import { useState } from "react";


import useAuth from "../../hooks/useAuth";


import DashboardPeriodFilter from
  "../../components/admin/dashboard/DashboardPeriodFilter";





import { adminInventory } from
  "../../data/adminInventoryData";

import { getInventorySummary } from
  "../../utils/inventoryUtils";

import {
  dashboardData,
  currentStoreData,
} from "../../data/adminDashboardData";

import {
  Sparkles,
} from "lucide-react";

import {
  Wallet,
  ShoppingBag,
  Package,
  Users,
} from "lucide-react";

import StatCard from "../../components/admin/dashboard/StatCard";

import formatCurrency from "../../utils/formatCurrency";

import {
  Clock3,
  TriangleAlert,
  PackageX,
  CircleCheck,
} from "lucide-react";

import StoreHealthCard from "../../components/admin/dashboard/StoreHealthCard";

import {
  Warehouse,
} from "lucide-react";

import RecentOrders from "../../components/admin/dashboard/RecentOrders";

import LowStockOverview from "../../components/admin/dashboard/LowStockOverview";

import {
  adminOrders,
} from "../../data/adminOrdersData";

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
