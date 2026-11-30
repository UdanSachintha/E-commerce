
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  TriangleAlert,
  PackageX,
  CircleCheck,
} from "lucide-react";

import LowStockProduct from "./LowStockProduct";

import {
  getInventorySummary,
  getAttentionProducts,
} from "../../../utils/inventoryUtils";

export default function LowStockOverview({
  products = [],
  limit = 5,
}) {
  const summary =
    getInventorySummary(products);

  const attentionProducts =
    getAttentionProducts(products);

  const visibleProducts =
    attentionProducts.slice(0, limit);

  return (
    <section className="min-w-0
      rounded-2xl border
      border-[#E2E7E2] bg-white
      p-5 sm:p-6">

      {/* Section header */}

      <div className="flex flex-wrap
        items-start justify-between
        gap-4">

        <div>

          <h3 className="text-lg
            font-semibold text-heading">

            Low Stock Overview

          </h3>

          <p className="mt-1.5 text-xs
            text-muted sm:text-sm">

            Products requiring inventory
            attention.

          </p>

        </div>

        <Link
          to="/admin/inventory"
          className="inline-flex items-center
            gap-1.5 text-xs font-semibold
            text-primary hover:underline
            sm:text-sm"
        >

          View inventory

          <ArrowUpRight size={16} />

        </Link>

      </div>

      {/* Inventory summary cards */}

      <div className="mt-6 grid
        grid-cols-2 gap-3">

        {/* Low stock */}

        <div className="rounded-xl
          border border-amber-100
          bg-amber-50 p-3 sm:p-4">

          <div className="flex
            items-center gap-2">

            <TriangleAlert
              size={17}
              className="shrink-0
                text-amber-600"
            />

            <p className="text-xs
              font-medium text-amber-700">

              Low Stock

            </p>

          </div>

          <p className="mt-3 text-2xl
            font-bold text-amber-700">

            {summary.lowStock}

          </p>

          <p className="mt-1 text-[11px]
            text-amber-700">

            Products running low

          </p>

        </div>

        {/* Out of stock */}

        <div className="rounded-xl
          border border-red-100
          bg-red-50 p-3 sm:p-4">

          <div className="flex
            items-center gap-2">

            <PackageX
              size={17}
              className="shrink-0
                text-red-600"
            />

            <p className="text-xs
              font-medium text-red-700">

              Out of Stock

            </p>

          </div>

          <p className="mt-3 text-2xl
            font-bold text-red-700">

            {summary.outOfStock}

          </p>

          <p className="mt-1 text-[11px]
            text-red-700">

            Products unavailable

          </p>

        </div>

      </div>

      {/* Products requiring attention */}

      {visibleProducts.length > 0 ? (

        <div className="mt-5">

          <div className="divide-y
            divide-[#E2E7E2]">

            {visibleProducts.map((product) => (

              <LowStockProduct
                key={product.id}
                product={product}
              />

            ))}

          </div>

          <div className="mt-3 flex
            flex-wrap items-center
            justify-between gap-3
            border-t border-[#E2E7E2]
            pt-4">

            <p className="text-xs text-muted">

              Showing {visibleProducts.length} of{" "}
              {attentionProducts.length} products
              requiring attention

            </p>

            <Link
              to="/admin/inventory"
              className="text-xs font-medium
                text-primary hover:underline"
            >

              Manage inventory

            </Link>

          </div>

        </div>

      ) : (

        /* Healthy inventory state */

        <div className="flex flex-col
          items-center justify-center
          py-12 text-center">

          <div className="flex h-14 w-14
            items-center justify-center
            rounded-full bg-emerald-50
            text-emerald-600">

            <CircleCheck size={26} />

          </div>

          <h4 className="mt-4
            font-semibold text-heading">

            {products.length === 0
              ? "No inventory records"
              : "Inventory looks healthy"}

          </h4>

          <p className="mt-2
            text-sm text-muted">

            {products.length === 0
              ? "Inventory records will appear here."
              : "All products have sufficient stock."}

          </p>

        </div>

      )}

    </section>
  );
}
