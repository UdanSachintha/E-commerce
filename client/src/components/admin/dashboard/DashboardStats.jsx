
import {
  Wallet,
  ShoppingBag,
  Package,
  Users,
} from "lucide-react";

import StatCard from "./StatCard";

import formatCurrency from
  "../../../utils/formatCurrency";

const numberFormatter =
  new Intl.NumberFormat("en-LK");

export default function DashboardStats({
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
