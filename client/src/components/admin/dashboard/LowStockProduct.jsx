
import { useState } from "react";
import { Package } from "lucide-react";

import StatusBadge from "../StatusBadge";

import {
  getStockStatus,
  getStockPercentage,
} from "../../../utils/inventoryUtils";

export default function LowStockProduct({
  product,
}) {
  const [imageError, setImageError] =
    useState(false);

  const status = getStockStatus(
    product.stock,
    product.lowStockThreshold
  );

  const percentage = getStockPercentage(
    product.stock,
    product.lowStockThreshold
  );

  const barColor =
    status === "Out of Stock"
      ? "bg-red-500"
      : status === "Low Stock"
      ? "bg-amber-500"
      : "bg-emerald-500";

  return (
    <div className="flex flex-wrap
      items-start gap-3 py-4
      sm:flex-nowrap sm:items-center">

      {/* Product image */}

      <div className="flex h-16 w-16
        shrink-0 items-center
        justify-center overflow-hidden
        rounded-xl bg-soft-green">

        {product.image && !imageError ? (

          <img
            src={product.image}
            alt={product.name}
            onError={() => setImageError(true)}
            className="h-full w-full
              object-cover"
          />

        ) : (

          <Package
            size={25}
            className="text-primary"
          />

        )}

      </div>

      {/* Product information */}

      <div className="min-w-0
        flex-1 basis-[120px]">

        <p className="text-sm
          font-semibold text-heading">

          {product.name}

        </p>

        <p className="mt-1 text-[11px]
          text-muted">

          {product.sku} · {product.category}

        </p>

        {/* Stock progress bar */}

        <div
          role="progressbar"
          aria-label={`${product.name} stock relative to threshold`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percentage)}
          aria-valuetext={`${product.stock} units, threshold ${product.lowStockThreshold}`}
          className="mt-3 h-1.5
            overflow-hidden rounded-full
            bg-[#E8E5DC]"
        >

          <div
            className={`h-full rounded-full
              transition-all duration-300
              ${barColor}`}
            style={{
              width: `${percentage}%`,
            }}
          />

        </div>

        <p className="mt-1.5
          text-[11px] text-muted">

          {product.stock} units / threshold{" "}
          {product.lowStockThreshold}

        </p>

      </div>

      {/* Stock status */}

      <div className="shrink-0
        text-right">

        <StatusBadge status={status} />

        <p
          className={`mt-2 text-xs
            font-semibold ${
              product.stock === 0
                ? "text-red-600"
                : "text-amber-600"
            }`}
        >

          {product.stock === 0
            ? "Restock required"
            : `${product.stock} units left`}

        </p>

      </div>

    </div>
  );
}
