
import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

export default function MegaMenu({
  category,
  getShoppingPath,
  onClose,
}) {
  const reduceMotion = useReducedMotion();

  if (!category) return null;

  const categoryPath =
    `/products?category=${category.slug}`;

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: -8 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.22,
        ease: "easeOut",
      }}
      className="absolute left-0 top-full
        z-50 w-full border-t border-border
        bg-white shadow-xl"
    >

      <div
        className="mx-auto grid max-w-[1440px]
          grid-cols-[1fr_1fr_1.2fr]
          gap-10 px-12 py-9"
      >

        {/* Column 1 - Introduction */}
        <div className="border-r border-border pr-8">

          <p
            className="text-xs font-medium
              uppercase tracking-[0.2em]
              text-muted"
          >
            Explore Collection
          </p>

          <h3
            className="mt-4 font-serif
              text-4xl text-heading"
          >
            {category.name}
          </h3>

          <div
            className="mt-4 h-px w-12
              bg-primary"
          />

          <p
            className="mt-4 text-sm
              leading-relaxed text-muted"
          >
            {category.description}
          </p>

          <Link
            to={getShoppingPath(categoryPath)}
            onClick={onClose}
            className="group mt-7 inline-flex
              items-center gap-3 rounded-sm
              bg-primary px-5 py-3
              text-sm font-medium text-white
              transition-colors hover:bg-heading"
          >
            View All Collection

            <ArrowRight
              size={17}
              className="transition-transform
                motion-safe:group-hover:translate-x-1"
            />

          </Link>

        </div>

        {/* Column 2 - Subcategories */}
        <div>

          <p
            className="mb-5 text-xs font-semibold
              uppercase tracking-wider
              text-primary"
          >
            Shop by Category
          </p>

          <ul className="space-y-1">

            {category.items.map((item) => (

              <li key={item}>

                <Link
                  to={getShoppingPath(
                    `${categoryPath}&subcategory=${
                      encodeURIComponent(item)
                    }`
                  )}
                  onClick={onClose}
                  className="group flex items-center
                    justify-between rounded-sm
                    px-3 py-3 text-sm text-heading
                    transition-colors
                    hover:bg-soft-green
                    hover:text-primary"
                >

                  {item}

                  <ArrowUpRight
                    size={16}
                    className="opacity-0
                      transition-opacity
                      group-hover:opacity-100
                      group-focus-visible:opacity-100"
                  />

                </Link>

              </li>

            ))}

          </ul>

        </div>

        {/* Column 3 - Collection image */}
        <Link
          to={getShoppingPath(categoryPath)}
          onClick={onClose}
          className="group relative min-h-[280px]
            overflow-hidden rounded-sm bg-cream"
        >

          <img
            src={category.image}
            alt={`${category.name} furniture collection`}
            className="absolute inset-0 h-full
              w-full object-cover
              transition-transform duration-700
              motion-safe:group-hover:scale-105"
          />

          <div
            className="absolute inset-0
              bg-gradient-to-t from-black/70
              via-black/10 to-transparent"
          />

          <div
            className="absolute bottom-0
              left-0 right-0 p-6 text-white"
          >

            <p
              className="text-xs uppercase
                tracking-[0.2em] text-white/80"
            >
              Discover Velora
            </p>

            <div
              className="mt-2 flex items-center
                justify-between gap-3"
            >

              <h4 className="font-serif text-2xl">
                {category.name}
              </h4>

              <ArrowRight size={22} />

            </div>

          </div>

        </Link>

      </div>

    </motion.div>
  );
}
