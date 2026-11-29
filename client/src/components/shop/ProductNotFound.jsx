
import { Link } from "react-router-dom";

import {
  PackageSearch,
  ArrowRight,
} from "lucide-react";

export default function ProductNotFound() {
  return (
    <section className="flex min-h-[500px]
      flex-col items-center justify-center
      px-6 py-16 text-center">

      <div className="mb-7 flex h-24 w-24
        items-center justify-center
        rounded-full bg-soft-green">

        <PackageSearch
          size={42}
          strokeWidth={1.5}
          className="text-primary"
        />

      </div>

      <h1 className="font-serif text-4xl
        text-heading">
        Product not found
      </h1>

      <p className="mt-5 max-w-md
        text-sm leading-7 text-muted">
        The product you're looking for
        may no longer be available or
        the link may be incorrect.
        Explore our collection to find
        something you'll love.
      </p>

      <div className="mt-8 flex flex-wrap
        justify-center gap-3">

        <Link
          to="/products"
          className="inline-flex items-center
            gap-2 rounded-lg bg-primary
            px-6 py-3 text-sm font-medium
            text-white hover:bg-heading"
        >
          Browse Products
          <ArrowRight size={17} />
        </Link>

        <Link
          to="/shop"
          className="rounded-lg border
            border-primary px-6 py-3
            text-sm font-medium text-primary
            hover:bg-soft-green"
        >
          Back to Shop
        </Link>

      </div>

    </section>
  );
}
