
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { furnitureCategories } from
  "../../data/furnitureCategories";

import ShopSectionHeading from
  "./ShopSectionHeading";

export default function ShopCategories() {
  const reduceMotion = useReducedMotion();

  return (
    <section>

      <ShopSectionHeading
        subtitle="Find your style"
        title="Shop by Category"
        description="Explore furniture designed for every corner of your home."
        link="/products"
        linkText="Explore all"
      />

      <div className="grid grid-cols-2
        gap-x-4 gap-y-7 sm:grid-cols-4
        lg:grid-cols-8 lg:gap-4">

        {furnitureCategories.map((category, index) => (

          <motion.div
            key={category.slug}
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 25 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.5,
              delay: reduceMotion
                ? 0
                : (index % 4) * 0.08,
            }}
          >

            <Link
              to={`/products?type=${encodeURIComponent(category.slug)}`}
              className="group block"
            >

              <div className="relative aspect-square
                overflow-hidden rounded-xl
                bg-soft-green">

                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full
                    object-cover transition-transform
                    duration-500
                    group-hover:scale-110
                    motion-reduce:transform-none"
                />

                <div className="absolute bottom-2
                  right-2 flex h-8 w-8
                  items-center justify-center
                  rounded-full bg-white/90
                  text-primary transition-colors
                  group-hover:bg-primary
                  group-hover:text-white">

                  <ArrowUpRight size={16} />

                </div>

              </div>

              <h3 className="mt-3 text-center
                text-sm font-medium text-heading
                transition-colors
                group-hover:text-primary">

                {category.name}

              </h3>

            </Link>

          </motion.div>

        ))}

      </div>

    </section>
  );
}
