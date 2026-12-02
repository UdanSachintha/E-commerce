
import { useState } from "react";

import {
  ChartNoAxesCombined,
  Info,
} from "lucide-react";

import DashboardPeriodFilter from
  "../../components/admin/dashboard/DashboardPeriodFilter";


import AnalyticsOverview from
  "../../components/admin/analytics/AnalyticsOverview";

import { dashboardData } from
  "../../data/adminDashboardData";

import {
  Wallet,
  ShoppingBag,
  Calculator,
  CircleCheck,
} from "lucide-react";

import StatCard from "../../components/admin/dashboard/StatCard";

import formatCurrency from "../../utils/formatCurrency";

export default function AdminAnalytics() {
  const [period, setPeriod] =
    useState("30");

  const selectedData =
    dashboardData[period] ||
    dashboardData["30"];

  return (
    <div className="w-full
      min-w-0 space-y-8">

      {/* Page heading */}

      <section className="flex
        flex-col gap-5
        sm:flex-row sm:items-end
        sm:justify-between">

        <div>

          <div className="flex
            items-center gap-2
            text-xs font-semibold
            uppercase tracking-[0.2em]
            text-primary">

            <ChartNoAxesCombined size={16} />

            Business Insights

          </div>

          <h1 className="mt-3
            text-3xl font-bold
            tracking-tight text-heading
            sm:text-4xl">

            Sales Analytics

          </h1>

          <p className="mt-3
            max-w-2xl text-sm
            leading-6 text-muted">

            Monitor your revenue,
            understand customer purchasing
            trends and evaluate your
            store performance.

          </p>

        </div>

        <DashboardPeriodFilter
          value={period}
          onChange={setPeriod}
        />

      </section>

      {/* Demo data notice */}

      <div className="flex items-start
        gap-3 rounded-xl
        border border-[#E2E7E2]
        bg-white px-4 py-3">

        <Info
          size={18}
          className="shrink-0 text-primary"
        />

        <p className="text-xs
          leading-5 text-muted">

          Analytics currently display
          demonstration data. Live reports
          will be available after
          backend integration.

        </p>

      </div>

      {/* Analytics statistics */}

      <AnalyticsSummary
        data={selectedData}
      />

      {/* Interactive charts */}

      <AnalyticsOverview
        period={period}
      />

    </div>
  );
}

const numberFormatter =
  new Intl.NumberFormat("en-LK");

function AnalyticsSummary({
  data,
}) {
  const averageOrderValue =
    data.orders.value > 0
      ? data.revenue.value /
        data.orders.value
      : 0;

  const completionRate =
    data.orders.value > 0
      ? (
          (data.completedOrders /
            data.orders.value) *
          100
        ).toFixed(1)
      : "0.0";

  const summary = [
    {
      title: "Total Revenue",
      value: formatCurrency(
        data.revenue.value
      ),
      icon: Wallet,
      growth: data.revenue.growth,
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
      title: "Average Order Value",
      value: formatCurrency(
        averageOrderValue
      ),
      icon: Calculator,
      description: "Revenue per placed order",
    },

    {
      title: "Completed Orders",
      value: numberFormatter.format(
        data.completedOrders
      ),
      icon: CircleCheck,
      description:
        `${completionRate}% completion rate`,
      path: "/admin/orders",
    },
  ];

  return (
    <div className="grid grid-cols-1
      gap-4 sm:grid-cols-2
      xl:grid-cols-4">

      {summary.map((item, index) => (
        <StatCard
          key={item.title}
          {...item}
          index={index}
        />
      ))}

    </div>
  );
}
