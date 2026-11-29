
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

export default function ShopHero() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 25 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.1 }}
      className="grid overflow-hidden
        rounded-2xl bg-primary lg:grid-cols-2"
    >

      {/* Hero content */}

      <div className="flex min-h-[340px]
        flex-col justify-center
        px-7 py-12 text-white
        sm:px-12 lg:min-h-[440px]
        xl:px-16 xl:py-16">

        <p className="text-[11px] font-medium
          uppercase tracking-[0.25em]
          text-white/70">
          The Velora Collection
        </p>

        <div className="my-6 h-px
          w-12 bg-white/50" />

        <h2 className="max-w-xl font-serif
          text-4xl leading-[1.15]
          sm:text-5xl xl:text-6xl">
          A home that feels like you.
        </h2>

        <p className="mt-6 max-w-md
          text-sm leading-relaxed
          text-white/75 sm:text-base">
          Thoughtfully crafted furniture
          that brings comfort, character
          and beauty into everyday living.
        </p>

        <div className="mt-8 flex flex-wrap
          items-center gap-4">

          <Link
            to="/products"
            className="group inline-flex items-center
              gap-3 rounded-lg bg-white
              px-6 py-4 text-sm font-semibold
              text-primary transition-colors
              hover:bg-soft-green"
          >
            Explore collection

            <ArrowRight
              size={18}
              className="transition-transform
                group-hover:translate-x-1"
            />
          </Link>

          <Link
            to="/products?sort=newest"
            className="text-sm font-medium
              text-white/90 hover:underline"
          >
            New arrivals
          </Link>

        </div>

      </div>

      {/* Hero image */}

      <div className="group relative
        min-h-[280px] overflow-hidden
        sm:min-h-[360px] lg:min-h-[440px]">

        <img
          src="/images/shop/shop-hero.jpg"
          alt="Beautiful living room with a cream sofa and natural wooden furniture"
          fetchPriority="high"
          className="absolute inset-0
            h-full w-full object-cover
            transition-transform duration-700
            group-hover:scale-105
            motion-reduce:transform-none"
        />

        <div className="absolute inset-0
          bg-gradient-to-t
          from-black/25 to-transparent" />

        <div className="absolute bottom-5
          right-5 rounded-lg bg-white/90
          px-4 py-3 backdrop-blur-sm">

          <p className="text-[10px]
            uppercase tracking-widest text-muted">
            Inspired living
          </p>

          <p className="mt-1 font-serif
            text-lg text-heading">
            Comfort meets design.
          </p>

        </div>

      </div>

    </motion.section>
  );
}
