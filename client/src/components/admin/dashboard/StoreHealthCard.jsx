
import { Link } from "react-router-dom";

import { ChevronRight } from "lucide-react";

const variants = {
  warning: "bg-amber-50 text-amber-600",

  danger: "bg-red-50 text-red-600",

  success: "bg-green-50 text-green-700",

  default: "bg-soft-green text-primary",
};

export default function StoreHealthCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "default",
  path,
}) {
  const iconClass =
    variants[variant] || variants.default;

  return (
    <Link
      to={path}
      className="group flex min-w-0
        items-start gap-4
        rounded-xl border
        border-[#E2E7E2]
        bg-white p-5
        transition-all
        hover:border-primary/30
        hover:shadow-sm"
    >

      <div className={`flex h-11 w-11
        shrink-0 items-center
        justify-center rounded-xl
        ${iconClass}`}>

        <Icon size={22} strokeWidth={1.8} />

      </div>

      <div className="min-w-0 flex-1">

        <p className="text-xs
          font-medium text-muted
          sm:text-sm">

          {title}

        </p>

        <p className="mt-1 text-2xl
          font-bold text-heading
          tabular-nums">

          {value}

        </p>

        <p className="mt-2 text-xs
          leading-5 text-muted">

          {description}

        </p>

      </div>

      <ChevronRight
        size={17}
        className="mt-1 shrink-0
          text-muted
          transition-transform
          group-hover:translate-x-1
          group-hover:text-primary"
      />

    </Link>
  );
}
