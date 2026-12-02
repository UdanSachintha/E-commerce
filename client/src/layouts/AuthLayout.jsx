import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import BrandLogo from "../components/common/BrandLogo";
import { motion, useReducedMotion } from "framer-motion";

function AuthHeader() {
  return (
    <header className="border-b border-border bg-white">

      <div
        className="mx-auto flex max-w-[1600px]
          items-center justify-between gap-4
          px-5 py-4 md:px-10 md:py-5"
      >

        {/* logo */}
        <BrandLogo />

        {/* Back to home button */}
        <Link
          to="/"
          className="group inline-flex items-center
            gap-2 rounded-full border border-border
            px-3 py-2 text-sm font-medium
            text-primary transition-all duration-300
            hover:border-primary hover:bg-soft-green
            sm:px-5 sm:py-3"
        >

          <ArrowLeft
            size={17}
            className="transition-transform duration-300
              motion-safe:group-hover:-translate-x-1"
          />

          <span className="hidden sm:inline">
            Back to home
          </span>

          <span className="sm:hidden">
            Home
          </span>

        </Link>

      </div>

    </header>
  );
}

const panelContent = {
  login: {
    image: "/images/auth/login-interior.jpg",
    alt: "Beautifully furnished modern living room",
    subtitle: "THE ART OF LIVING",
    title: "Beautiful spaces begin with you.",
    description:
      "Timeless furniture. Meaningful moments. A place to call home.",
    features: [],
  },

  register: {
    image: "/images/auth/register-interior.jpg",
    alt: "Elegant contemporary dining room",
    subtitle: "MAKE ROOM FOR BETTER LIVING",
    title: "Your home. Your story.",
    description:
      "Join Velora and discover furniture that feels like you.",
    features: [
      "Discover curated furniture collections",
      "Find inspiration for your home",
      "Become part of the Velora community",
    ],
  },
};
function AuthImagePanel({
  variant = "login",
}) {
  const reduceMotion = useReducedMotion();

  const content =
    panelContent[variant] || panelContent.login;

  return (
    <motion.aside
      key={variant}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, x: -25 }
      }
      animate={{
        opacity: 1,
        x: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.7,
        ease: "easeOut",
      }}
      className="relative hidden min-h-[680px]
        overflow-hidden rounded-2xl
        bg-primary lg:block"
    >

      {/* Background image */}
      <img
        src={content.image}
        alt={content.alt}
        className="absolute inset-0 h-full
          w-full object-cover"
        fetchPriority="high"
      />

      {/* Gradient overlay */}
      <div
        className="absolute inset-0
          bg-gradient-to-t
          from-black/85 via-black/25
          to-transparent"
      />


      {/* Bottom content */}
      <motion.div
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 30 }
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.8,
          delay: reduceMotion ? 0 : 0.3,
          ease: "easeOut",
        }}
        className="absolute bottom-0 left-0
          right-0 p-8 text-white xl:p-12"
      >

        <p
          className="mb-5 text-xs font-medium
            uppercase tracking-[0.25em]
            text-white/80"
        >
          {content.subtitle}
        </p>

        <div className="mb-6 h-px w-16 bg-white/70" />

        <h2
          className="max-w-lg font-serif
            text-4xl leading-tight
            xl:text-5xl 2xl:text-6xl"
        >
          {content.title}
        </h2>

        <p
          className="mt-5 max-w-md text-sm
            leading-relaxed text-white/85
            xl:text-base"
        >
          {content.description}
        </p>

        {/* Registration benefits */}
        {content.features.length > 0 && (

          <ul className="mt-7 space-y-3">

            {content.features.map((feature) => (

              <li
                key={feature}
                className="flex items-center
                  gap-3 text-sm text-white/90"
              >

                <CheckCircle2
                  size={18}
                  className="shrink-0 text-white"
                />

                {feature}

              </li>

            ))}

          </ul>

        )}

        {/* Brand signature */}
        <div
          className="mt-8 border-t
            border-white/20 pt-5"
        >
          <span
            className="text-xs uppercase
              tracking-[0.3em] text-white/70"
          >
            — Velora Furniture & Living
          </span>
        </div>

      </motion.div>

    </motion.aside>
  );
}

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
