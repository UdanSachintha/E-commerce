
import RevenueChart from "./RevenueChart";

import CategorySalesChart from
  "./CategorySalesChart";

import OrderStatusChart from
  "./OrderStatusChart";

import { analyticsData } from
  "../../../data/adminAnalyticsData";

export default function AnalyticsOverview({
  period = "30",
}) {
  const selectedData =
    analyticsData[period] ||
    analyticsData["30"];

  return (
    <div className="min-w-0 space-y-5">

      {/* Revenue and order trends */}

      <RevenueChart
        data={selectedData.performance}
      />

      {/* Category and order analytics */}

      <div className="grid min-w-0
        grid-cols-1 gap-5
        xl:grid-cols-2">

        <CategorySalesChart
          data={selectedData.categories}
        />

        <OrderStatusChart
          data={selectedData.orderStatus}
        />

      </div>

    </div>
  );
}
