import { Link } from "react-router-dom";

import { ArrowUpRight } from "lucide-react";

import AnalyticsOverview from
  "../../components/admin/analytics/AnalyticsOverview";

import { useState } from "react";


import useAuth from "../../hooks/useAuth";

import DashboardWelcome from
  "../../components/admin/dashboard/DashboardWelcome";

import DashboardPeriodFilter from
  "../../components/admin/dashboard/DashboardPeriodFilter";

import DashboardStats from
  "../../components/admin/dashboard/DashboardStats";

import StoreHealth from
  "../../components/admin/dashboard/StoreHealth";

import QuickManagement from
  "../../components/admin/dashboard/QuickManagement";

import StoreOperations from
  "../../components/admin/dashboard/StoreOperations";

import { adminInventory } from
  "../../data/adminInventoryData";

import { getInventorySummary } from
  "../../utils/inventoryUtils";

import {
  dashboardData,
  currentStoreData,
} from "../../data/adminDashboardData";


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
