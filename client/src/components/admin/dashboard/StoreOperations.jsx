
import RecentOrders from "./RecentOrders";

import LowStockOverview from
  "./LowStockOverview";

import { adminOrders } from
  "../../../data/adminOrdersData";

import { adminInventory } from
  "../../../data/adminInventoryData";

export default function StoreOperations() {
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
