import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";
import { products } from "../../data/product";

export default function BestSellers() {
  return (
    <section id="bestsellers" className="px-2 py-10">

      <div className="mb-8 flex flex-wrap items-end
        justify-between gap-4">

        <div>
          <h2 className="font-display text-2xl
            text-heading md:text-3xl">
            Objects you'll love coming home to.
          </h2>

          <p className="mt-2 text-sm text-muted">
            Our most-loved pieces. Yours to make a home.
          </p>
        </div>

        <Link
          to="/products"
          className="flex items-center gap-2
            text-sm font-medium text-primary
            hover:underline"
        >
          Shop all bestsellers
          <ArrowRight size={16} />
        </Link>

      </div>

      <div className="grid grid-cols-2
        gap-5 lg:grid-cols-4">

        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}

      </div>

    </section>
  );
}