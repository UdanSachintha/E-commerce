
import {
  Wallet,
  ShoppingBag,
  Calculator,
  CircleCheck,
} from "lucide-react";

import StatCard from
  "../dashboard/StatCard";

import formatCurrency from
  "../../../utils/formatCurrency";

const numberFormatter =
  new Intl.NumberFormat("en-LK");

export default function AnalyticsSummary({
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
