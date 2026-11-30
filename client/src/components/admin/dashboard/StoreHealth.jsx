
import {
  Clock3,
  TriangleAlert,
  PackageX,
  CircleCheck,
} from "lucide-react";

import StoreHealthCard from
  "./StoreHealthCard";

export default function StoreHealth({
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
