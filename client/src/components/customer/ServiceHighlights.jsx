
import { motion, useReducedMotion } from "framer-motion";
import { services } from "../../data/services";

export default function ServiceHighlights() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Our shopping benefits"
      className="border-y border-border bg-background"
    >
      <div
        className="mx-auto max-w-[1440px]
          px-5 py-8 md:px-12 md:py-10"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4">

          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <motion.div
                key={service.id}
                initial={
  reduceMotion
    ? false
    : { opacity: 0, y: 50 }
}
whileInView={{
  opacity: 1,
  y: 0,
}}
viewport={{
  once: false,
  amount: 0.3,
}}
transition={{
  duration: reduceMotion ? 0 : 0.8,
  delay: reduceMotion ? 0 : index * 0.2,
  ease: "easeOut",
}}
                className={`group flex flex-col
                  items-center justify-center
                  gap-3 px-3 py-6 text-center
                  xl:flex-row xl:gap-4
                  xl:px-6 xl:text-left

                  ${
                    index % 2 === 0
                      ? "border-r border-border"
                      : ""
                  }

                  ${
                    index < 2
                      ? "border-b border-border lg:border-b-0"
                      : ""
                  }

                  ${
                    index < services.length - 1
                      ? "lg:border-r lg:border-border"
                      : ""
                  }
                `}
              >

                {/* Service icon */}
                <div
                  className="flex h-14 w-14
                    shrink-0 items-center
                    justify-center rounded-full
                    bg-soft-green text-primary
                    transition-colors duration-300
                    group-hover:bg-primary
                    group-hover:text-white"
                >
                  <Icon
                    size={27}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </div>

                {/* Service information */}
                <div>
                  <h3
                    className="text-sm font-semibold
                      text-heading"
                  >
                    {service.title}
                  </h3>

                  <p
                    className="mt-1.5 text-xs
                      leading-relaxed text-muted"
                  >
                    {service.description}
                  </p>
                </div>

              </motion.div>
            );
          })}

        </div>
      </div>
    </section>
  );
}
