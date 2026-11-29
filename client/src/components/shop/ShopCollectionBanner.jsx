
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

export default function ShopCollectionBanner() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 30 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7 }}
      className="grid overflow-hidden
        rounded-2xl bg-soft-green
        lg:grid-cols-2"
    >

      {/* Collection image */}

      <div className="group relative
        min-h-[260px] overflow-hidden
        sm:min-h-[340px]">

        <img
          src="/images/shop/dining-collection.jpg"
          alt="Elegant wooden dining table with upholstered dining chairs"
          loading="lazy"
          className="absolute inset-0 h-full
            w-full object-cover
            transition-transform duration-700
            group-hover:scale-105
            motion-reduce:transform-none"
        />

      </div>

      {/* Collection content */}

      <div className="flex flex-col
        justify-center px-7 py-10
        sm:px-12 xl:px-16">

        <p className="text-[11px]
          font-medium uppercase
          tracking-[0.2em] text-muted">
          The Dining Collection
        </p>

        <h2 className="mt-4 font-serif
          text-4xl leading-tight
          text-heading xl:text-5xl">
          Gather beautifully.
        </h2>

        <p className="mt-5 max-w-md
          text-sm leading-relaxed
          text-muted sm:text-base">
          Create a space for shared meals,
          meaningful conversations and
          unforgettable moments.
          Discover dining furniture designed
          to bring people together.
        </p>

        <div className="mt-7">

          <Link
            to="/products?category=dining-room"
            className="group inline-flex
              items-center gap-3 rounded-lg
              bg-primary px-6 py-4
              text-sm font-medium text-white
              transition-colors hover:bg-heading"
          >
            Explore dining

            <ArrowRight
              size={18}
              className="transition-transform
                group-hover:translate-x-1"
            />

          </Link>

        </div>

      </div>

    </motion.section>
  );
}
