
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import SectionHeading from "../common/SectionHeading";
import { rooms } from "../../data/rooms";

export default function ShopByRoom() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Shop by room"
      className="bg-background py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1440px]
        px-5 md:px-12">

        {/* Section heading */}
        <SectionHeading
          subtitle="Furniture for every space"
          title="Shop by Room"
          description="Discover thoughtfully designed
            furniture for every corner of your home."
        />

        {/* Room category grid */}
        <div className="grid grid-cols-2
          gap-x-4 gap-y-8 md:gap-6
          lg:grid-cols-4">

          {rooms.map((room, index) => (
            <motion.div
              key={room.id}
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
                amount: 0.2,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.8,
                delay: reduceMotion ? 0 : index * 0.15,
                ease: "easeOut",
              }}
            >

              <Link
                to={`/products?category=${room.slug}`}
                className="group block rounded-sm
                  focus-visible:outline-2
                  focus-visible:outline-primary
                  focus-visible:outline-offset-4"
              >

                {/* Room image */}
                <div className="relative
                  aspect-[4/5] overflow-hidden
                  rounded-sm bg-cream">

                  <img
                    src={room.image}
                    alt={`${room.name} furniture collection`}
                    loading="lazy"
                    width={800}
                    height={1000}
                    className="h-full w-full object-cover
                      transition-transform duration-700
                      ease-out group-hover:scale-110
                      motion-reduce:transform-none
                      motion-reduce:transition-none"
                  />

                  {/* Image overlay */}
                  <div className="absolute inset-0
                    bg-black/0 transition-colors
                    duration-500
                    group-hover:bg-black/10"
                  />

                  {/* Image hover label */}
                  <div className="absolute inset-x-0
                    bottom-5 flex justify-center
                    opacity-0 transition-opacity
                    duration-300
                    group-hover:opacity-100
                    group-focus-visible:opacity-100">

                    <span className="hidden items-center
                      gap-2 rounded-sm bg-white
                      px-5 py-3 text-xs font-medium
                      text-primary md:inline-flex">

                      Explore Collection

                      <ArrowRight size={15} />

                    </span>
                  </div>

                </div>

                {/* Room information */}
                <div className="mt-4 flex
                  items-center justify-between
                  gap-2 md:mt-5">

                  <div className="min-w-0">

                    <h3 className="font-serif
                      text-lg font-medium
                      text-heading md:text-2xl">

                      {room.name}

                    </h3>

                    <p className="mt-1.5 text-xs
                      leading-relaxed text-muted
                      md:text-sm">

                      {room.description}

                    </p>

                  </div>

                  {/* Navigation arrow */}
                  <div className="flex h-9 w-9
                    shrink-0 items-center
                    justify-center rounded-full
                    bg-soft-green text-primary
                    transition-colors duration-300
                    group-hover:bg-primary
                    group-hover:text-white
                    md:h-11 md:w-11">

                    <ArrowUpRight
                      size={20}
                      strokeWidth={1.6}
                      className="transition-transform
                        duration-300
                        group-hover:-translate-y-0.5
                        group-hover:translate-x-0.5
                        motion-reduce:transform-none"
                    />

                  </div>

                </div>

              </Link>

            </motion.div>
          ))}

        </div>

        {/* Explore all furniture button */}
        <div className="mt-10 flex
          justify-center md:mt-14">

          <Link
            to="/products"
            className="group inline-flex
              items-center gap-3 rounded-sm
              border border-primary px-7 py-3.5
              text-sm font-medium text-primary
              transition-colors duration-300
              hover:bg-primary hover:text-white"
          >

            Explore All Furniture

            <ArrowRight
              size={18}
              className="transition-transform
                duration-300
                group-hover:translate-x-1
                motion-reduce:transform-none"
            />

          </Link>

        </div>

      </div>
    </section>
  );
}
