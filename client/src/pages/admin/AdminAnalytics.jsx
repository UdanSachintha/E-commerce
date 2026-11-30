
import { useState } from "react";

import {
  ChartNoAxesCombined,
  Info,
} from "lucide-react";

import DashboardPeriodFilter from
  "../../components/admin/dashboard/DashboardPeriodFilter";

import AnalyticsSummary from
  "../../components/admin/analytics/AnalyticsSummary";

import AnalyticsOverview from
  "../../components/admin/analytics/AnalyticsOverview";

import { dashboardData } from
  "../../data/adminDashboardData";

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
