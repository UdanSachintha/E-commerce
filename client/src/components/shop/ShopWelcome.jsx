
import { Sun } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import useAuth from "../../hooks/useAuth";

export default function ShopWelcome() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();

  const firstName =
    user?.fullName?.trim().split(/\s+/)[0];

  return (
    <motion.section
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="flex items-center
        justify-between gap-4"
    >
      <div>

        <p className="mb-3 text-[11px]
          font-medium uppercase tracking-[0.2em]
          text-muted">
          Your personal shopping space
        </p>

        <h1 className="font-serif text-3xl
          text-heading sm:text-4xl lg:text-5xl">
          Welcome back{firstName ? `, ${firstName}` : ""}!
        </h1>

        <p className="mt-3 text-sm
          leading-relaxed text-muted sm:text-base">
          Discover something beautiful
          for your home today.
        </p>

      </div>

      <div className="hidden h-16 w-16
        shrink-0 items-center justify-center
        rounded-full bg-soft-green sm:flex">

        <Sun
          size={30}
          strokeWidth={1.4}
          className="text-primary"
          aria-hidden="true"
        />

      </div>
    </motion.section>
  );
}
