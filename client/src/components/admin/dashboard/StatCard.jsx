
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

import { motion } from "framer-motion";

export default function StatCard({
  title,
  value,
  icon: Icon,
  growth = null,
  description = "vs previous period",
  path,
  index = 0,
}) {
  const isPositive = growth > 0;
  const isNegative = growth < 0;

  const GrowthIcon = isPositive
    ? TrendingUp
    : isNegative
      ? TrendingDown
      : Minus;

  const growthClass = isPositive
    ? "bg-green-50 text-green-700"
    : isNegative
      ? "bg-red-50 text-red-600"
      : "bg-gray-100 text-gray-600";

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.06,
      }}
      className="group flex min-w-0
        flex-col rounded-2xl
        border border-[#E2E7E2]
        bg-white p-5
        transition-shadow
        hover:shadow-md"
    >

      {/* Icon and navigation */}

      <div className="flex items-center
        justify-between">

        <div className="flex h-12 w-12
          items-center justify-center
          rounded-xl bg-soft-green
          text-primary">

          <Icon size={24} strokeWidth={1.8} />

        </div>

        {path && (
          <Link
            to={path}
            aria-label={`View ${title}`}
            className="rounded-lg p-2
              text-muted transition-colors
              hover:bg-soft-green
              hover:text-primary"
          >

            <ArrowUpRight size={19} />

          </Link>
        )}

      </div>

      {/* Statistics */}

      <div className="mt-5">

        <p className="text-sm
          font-medium text-muted">

          {title}

        </p>

        <p className="mt-2 break-words
          text-2xl font-bold
          tracking-tight text-heading
          tabular-nums xl:text-[26px]">

          {value}

        </p>

      </div>

      {/* Growth indicator */}

      <div className="mt-4 flex
        flex-wrap items-center
        gap-2">

        {growth !== null && (
          <span
            className={`inline-flex
              items-center gap-1
              rounded-md px-2 py-1
              text-xs font-semibold
              ${growthClass}`}
          >

            <GrowthIcon size={14} />

            {isPositive ? "+" : isNegative ? "-" : ""}
            {Math.abs(growth)}%

          </span>
        )}

        <span className="text-xs
          text-muted">

          {description}

        </span>

      </div>

    </motion.article>
  );
}
