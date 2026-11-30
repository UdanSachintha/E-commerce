
import { motion, useReducedMotion } from "framer-motion";

import AuthHeader from "../components/auth/AuthHeader";
import AuthImagePanel from "../components/auth/AuthImagePanel";

export default function AuthLayout({
  children,
  variant = "login",
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="flex min-h-dvh flex-col
        bg-background"
    >

      {/* Minimal authentication header */}
      <AuthHeader />

      {/* Main authentication content */}
      <main
        className="mx-auto grid w-full
          max-w-[1600px] flex-1
          grid-cols-1 gap-8
          px-5 py-6
          sm:px-8
          lg:grid-cols-2
          lg:gap-10 lg:px-8 lg:py-8
          xl:gap-16 xl:px-10"
      >

        {/* Left side - Furniture image */}
        <AuthImagePanel variant={variant} />

        {/* Right side - Authentication form */}
        <section
          className="flex min-w-0 items-center
            justify-center py-6 lg:py-10"
        >

          <motion.div
            key={variant}
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 25 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.65,
              delay: reduceMotion ? 0 : 0.15,
              ease: "easeOut",
            }}
            className="w-full max-w-[480px]"
          >

            {children}

          </motion.div>

        </section>

      </main>

      {/* Minimal authentication footer */}
      <footer
        className="px-5 py-5 text-center
          text-xs text-muted"
      >
        &copy; {new Date().getFullYear()} Velora
        All rights reserved.
      </footer>

    </div>
  );
}
