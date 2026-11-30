
import { motion, useReducedMotion } from "framer-motion";

import {
  CheckCircle2,
  Sparkles,
} from "lucide-react";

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

export default function AuthImagePanel({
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
