
import { Link } from "react-router-dom";

import {
  Package,
  ShoppingBag,
  Warehouse,
  Users,
  ArrowUpRight,
} from "lucide-react";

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

export default function QuickManagement() {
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
