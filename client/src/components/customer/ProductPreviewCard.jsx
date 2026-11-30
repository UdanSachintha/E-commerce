
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import useAuth from "../../hooks/useAuth";

export default function ProductPreviewCard({ product }) {
  const { user, loading } = useAuth();

  // Format product price in Sri Lankan rupees
  const formattedPrice = `Rs. ${new Intl.NumberFormat(
    "en-LK"
  ).format(product.price)}`;

  // Determine navigation destination
  const destination =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "customer"
        ? `/products?type=${product.type}`
        : "/login";

  return (
    <article
      className="group flex h-full flex-col
        overflow-hidden rounded-lg border
        border-border bg-white
        transition-shadow duration-300
        hover:shadow-lg"
    >

      {/* Product image */}
      <div
        className="relative aspect-[5/4]
          overflow-hidden bg-cream"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={1000}
          height={800}
          className="h-full w-full object-cover
            transition-transform duration-700
            ease-out group-hover:scale-105
            motion-reduce:transform-none
            motion-reduce:transition-none"
        />

        {/* Product badge */}
        {product.badge && (
          <span
            className={`absolute left-3 top-3
              rounded-sm px-3 py-1.5 text-[10px]
              font-medium uppercase tracking-wider
              ${
                product.badge === "New Arrival"
                  ? "bg-cream text-heading"
                  : "bg-primary text-white"
              }`}
          >
            {product.badge}
          </span>
        )}

      </div>

      {/* Product information */}
      <div className="flex flex-1 flex-col p-4 md:p-5">

        {/* Category */}
        <p
          className="text-[10px] font-medium
            uppercase tracking-[0.15em]
            text-muted md:text-xs"
        >
          {product.category}
        </p>

        {/* Product name */}
        <h3
          className="mt-2 font-serif text-lg
            leading-snug text-heading
            md:text-xl"
        >
          {product.name}
        </h3>

        {/* Product description */}
        <p
          className="mt-2 hidden text-sm
            leading-relaxed text-muted md:block"
        >
          {product.description}
        </p>

        {/* Product price */}
        <p
          className="mt-4 text-sm font-semibold
            text-primary md:text-base"
        >
          {formattedPrice}
        </p>

        {/* Product navigation */}
        <div className="mt-auto pt-5">

          <div className="border-t border-border pt-4">

            {loading ? (
              <span className="text-xs text-muted">
                Loading...
              </span>
            ) : (
              <Link
                to={destination}
                className="flex items-center
                  justify-between gap-2 text-xs
                  font-medium text-primary
                  md:text-sm"
              >
                {user?.role === "admin"
                  ? "Admin Dashboard"
                  : "Explore Product"}

                <ArrowUpRight
                  size={18}
                  strokeWidth={1.6}
                  className="shrink-0
                    transition-transform duration-300
                    group-hover:-translate-y-1
                    group-hover:translate-x-1
                    motion-reduce:transform-none"
                />

              </Link>
            )}

          </div>

        </div>

      </div>

    </article>
  );
}
