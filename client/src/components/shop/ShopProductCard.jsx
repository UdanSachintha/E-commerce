
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import formatCurrency from
  "../../utils/formatCurrency";

export default function ShopProductCard({
  product,
}) {
  const hasDiscount =
    product.originalPrice > product.price;

  const discount = hasDiscount
    ? Math.round(
        ((product.originalPrice - product.price) /
          product.originalPrice) * 100
      )
    : 0;

  const productPath =
    `/products/${product.id}`;

  const inStock = product.stock > 0;

  return (
    <article className="group flex h-full
      flex-col overflow-hidden rounded-xl
      border border-border bg-white
      transition-all duration-300
      hover:-translate-y-1 hover:shadow-lg
      motion-reduce:transform-none">

      {/* Product image */}

      <div className="relative aspect-square
        overflow-hidden bg-background">

        <Link
          to={productPath}
          aria-label={`View ${product.name}`}
          className="block h-full w-full"
        >

          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover
              transition-transform duration-500
              group-hover:scale-105
              motion-reduce:transform-none"
          />

        </Link>

        {/* Product badges */}

        <div className="absolute left-3 top-3
          flex flex-wrap gap-2">

          {product.isNew && (
            <span className="rounded-md
              bg-white px-2.5 py-1.5
              text-[10px] font-semibold
              uppercase tracking-wide
              text-primary shadow-sm">
              New
            </span>
          )}

          {hasDiscount && (
            <span className="rounded-md
              bg-[#A44935] px-2.5 py-1.5
              text-[10px] font-semibold
              text-white">
              {discount}% OFF
            </span>
          )}

        </div>

      </div>

      {/* Product information */}

      <div className="flex flex-1 flex-col
        p-3 sm:p-5">

        <p className="text-[10px]
          font-medium uppercase
          tracking-widest text-muted">
          {product.category}
        </p>

        <Link
          to={productPath}
          className="mt-2 font-serif
            text-lg leading-snug
            text-heading hover:text-primary
            sm:text-xl"
        >
          {product.name}
        </Link>

        <div className="mt-4 flex flex-wrap
          items-center gap-x-3 gap-y-1">

          <span className="text-sm
            font-semibold text-primary
            sm:text-base">
            {formatCurrency(product.price)}
          </span>

          {hasDiscount && (
            <span className="text-xs
              text-muted line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          )}

        </div>

        {typeof product.stock === "number" && (
  <div className="mt-3 flex items-center gap-2">

    <span
      className={`h-2 w-2 rounded-full
        ${
          inStock
            ? "bg-green-600"
            : "bg-red-500"
        }`}
    />

    <span
      className={`text-xs font-medium
        ${
          inStock
            ? "text-green-700"
            : "text-red-600"
        }`}
    >
      {inStock ? "In stock" : "Out of stock"}
    </span>

  </div>
)}

        <div className="mt-auto pt-5">

          <Link
            to={productPath}
            className="flex w-full items-center
              justify-center gap-2 rounded-lg
              border border-primary px-3 py-3
              text-xs font-medium text-primary
              transition-colors
              hover:bg-primary hover:text-white
              sm:text-sm"
          >
            View product
            <ArrowRight size={16} />
          </Link>

        </div>

      </div>

    </article>
  );
}
