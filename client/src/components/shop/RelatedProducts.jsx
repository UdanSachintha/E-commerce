
import { Link } from "react-router-dom";

import { ArrowRight } from "lucide-react";

import ShopProductCard from "./ShopProductCard";

import { shopProducts } from
  "../../data/shopProducts";

export default function RelatedProducts({
  product,
}) {
  const relatedProducts = shopProducts
    .filter(
      (item) =>
        item.id !== product.id &&
        item.categorySlug === product.categorySlug
    )
    .slice(0, 4);

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <section className="space-y-7">

      <div className="flex flex-wrap
        items-end justify-between gap-4">

        <div>

          <p className="mb-3 text-[11px]
            font-medium uppercase
            tracking-[0.25em] text-muted">
            Complete your space
          </p>

          <h2 className="font-serif text-3xl
            text-heading sm:text-4xl">
            You may also like.
          </h2>

          <p className="mt-3 text-sm
            leading-relaxed text-muted">
            Discover more thoughtfully selected
            pieces from this collection.
          </p>

        </div>

        <Link
          to={`/products?category=${encodeURIComponent(
            product.categorySlug
          )}`}
          className="inline-flex items-center
            gap-2 text-sm font-medium
            text-primary hover:underline"
        >

          View collection

          <ArrowRight size={17} />

        </Link>

      </div>

      <div className="grid grid-cols-1
        gap-5 min-[420px]:grid-cols-2
        lg:grid-cols-3 xl:grid-cols-4">

        {relatedProducts.map((item) => (

          <ShopProductCard
            key={item.id}
            product={item}
          />

        ))}

      </div>

    </section>
  );
}
