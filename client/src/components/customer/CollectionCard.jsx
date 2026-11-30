
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import useAuth from "../../hooks/useAuth";

export default function CollectionCard({ collection }) {
  const reduceMotion = useReducedMotion();

  const { user, loading } = useAuth();

  // Determine the navigation destination
  const destination =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "customer"
        ? collection.link
        : "/login";

  return (
    <article
      className={`grid overflow-hidden
        rounded-lg lg:grid-cols-2
        ${
          collection.reverse
            ? "bg-cream"
            : "bg-white"
        }`}
    >

      {/* Collection image */}
      <motion.div
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                x: collection.reverse ? 50 : -50,
              }
        }

        whileInView={{
          opacity: 1,
          x: 0,
        }}

        viewport={{
          once: false,
          amount: 0.2,
        }}

        transition={{
          duration: reduceMotion ? 0 : 0.8,
          ease: "easeOut",
        }}

        className={`group relative
          min-h-[280px] overflow-hidden
          bg-cream md:min-h-[380px]
          lg:min-h-[450px]
          ${
            collection.reverse
              ? "lg:order-2"
              : "lg:order-1"
          }`}
      >

        <img
          src={collection.image}
          alt={collection.title}
          loading="lazy"
          width={1200}
          height={900}
          className="absolute inset-0
            h-full w-full object-cover
            transition-transform duration-700
            ease-out group-hover:scale-105
            motion-reduce:transform-none
            motion-reduce:transition-none"
        />

        {/* Decorative image overlay */}
        <div
          className="absolute inset-0
            bg-black/0 transition-colors
            duration-500 group-hover:bg-black/10"
        />

      </motion.div>

      {/* Collection information */}
      <motion.div
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                x: collection.reverse ? -50 : 50,
              }
        }

        whileInView={{
          opacity: 1,
          x: 0,
        }}

        viewport={{
          once: false,
          amount: 0.2,
        }}

        transition={{
          duration: reduceMotion ? 0 : 0.8,
          delay: reduceMotion ? 0 : 0.15,
          ease: "easeOut",
        }}

        className={`flex flex-col
          items-start justify-center
          px-6 py-10 md:px-12 md:py-14
          lg:px-14 xl:px-20
          ${
            collection.reverse
              ? "lg:order-1"
              : "lg:order-2"
          }`}
      >

        {/* Collection number and subtitle */}
        <p
          className="text-xs font-semibold
            uppercase tracking-[0.2em]
            text-primary"
        >
          {collection.number} — {collection.subtitle}
        </p>

        {/* Collection title */}
        <h3
          className="mt-4 font-serif
            text-3xl leading-tight
            text-heading md:text-4xl
            xl:text-5xl"
        >
          {collection.title}
        </h3>

        {/* Decorative line */}
        <div
          className="mt-5 h-px w-14
            bg-primary"
        />

        {/* Collection description */}
        <p
          className="mt-5 max-w-lg
            text-sm leading-relaxed
            text-muted md:text-base"
        >
          {collection.description}
        </p>

        {/* Furniture types */}
        <div className="mt-6 flex flex-wrap gap-2">

          {collection.items.map((item) => (

            <span
              key={item}
              className="rounded-full
                border border-primary/20
                bg-white/60 px-3 py-1.5
                text-xs text-primary"
            >
              {item}
            </span>

          ))}

        </div>

        {/* Collection navigation */}
        {!loading && (

          <Link
            to={destination}
            className="group mt-8 inline-flex
              items-center gap-3 rounded-sm
              bg-primary px-6 py-3.5
              text-sm font-medium text-white
              transition-colors duration-300
              hover:bg-heading"
          >

            {user?.role === "admin"
              ? "Go to Admin Dashboard"
              : "Explore Collection"}

            <ArrowRight
              size={18}
              className="transition-transform
                duration-300
                group-hover:translate-x-1
                motion-reduce:transform-none"
            />

          </Link>

        )}

        {/* Guest information */}
        {!loading && !user && (

          <p className="mt-3 text-xs text-muted">
            Sign in to explore our full collection.
          </p>

        )}

      </motion.div>

    </article>
  );
}
