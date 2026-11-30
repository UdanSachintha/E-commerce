
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Scrollbar } from "swiper/modules";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import SectionHeading from "../common/SectionHeading";

import {
  furnitureCategories,
} from "../../data/furnitureCategories";

import "swiper/css";
import "swiper/css/scrollbar";

export default function ShopByCategory() {
  const swiperRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const updateNavigation = (swiper) => {
    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  };

  return (
    <section
      aria-label="Shop by category"
      className="category-slider bg-white
        py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1440px]
        px-5 md:px-12">

        {/* Section heading */}
        <SectionHeading
          subtitle="Find your perfect piece"
          title="Shop by Category"
          description="Explore our thoughtfully curated
            furniture collections and discover
            pieces that feel like home."
        />

        {/* Furniture category slider */}
        <Swiper
          modules={[A11y, Scrollbar]}

          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            updateNavigation(swiper);
          }}

          onSlideChange={updateNavigation}
          onResize={updateNavigation}
          onBreakpoint={updateNavigation}
          onReachBeginning={updateNavigation}
          onReachEnd={updateNavigation}
          onFromEdge={updateNavigation}

          slidesPerView={2.2}
          spaceBetween={16}
          speed={reduceMotion ? 0 : 600}
          grabCursor={true}
          watchOverflow={true}

          scrollbar={{
            draggable: true,
            hide: false,
          }}

          breakpoints={{
            640: {
              slidesPerView: 3,
              spaceBetween: 20,
            },
            768: {
              slidesPerView: 4,
              spaceBetween: 24,
            },
            1024: {
              slidesPerView: 5,
              spaceBetween: 24,
            },
            1280: {
              slidesPerView: 6,
              spaceBetween: 28,
            },
          }}

          className="!pb-10"
        >

          {furnitureCategories.map(
            (category, index) => (

              <SwiperSlide key={category.id}>

                <motion.div
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 40 }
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
                    duration: reduceMotion ? 0 : 0.7,
                    delay: reduceMotion
                      ? 0
                      : (index % 6) * 0.1,
                    ease: "easeOut",
                  }}
                >

                  <Link
                    to={`/products?type=${category.slug}`}
                    className="group block
                      rounded-lg text-center
                      focus-visible:outline-2
                      focus-visible:outline-primary
                      focus-visible:outline-offset-4"
                  >

                    {/* Circular category image */}
                    <div className="relative mx-auto
                      aspect-square w-full
                      overflow-hidden rounded-full
                      border border-border bg-cream
                      transition-colors duration-300
                      group-hover:border-primary">

                      <img
                        src={category.image}
                        alt={`${category.name} collection`}
                        loading="lazy"
                        width={600}
                        height={600}
                        className="h-full w-full
                          object-cover
                          transition-transform
                          duration-700 ease-out
                          group-hover:scale-110
                          motion-reduce:transform-none
                          motion-reduce:transition-none"
                      />

                      {/* Hover overlay */}
                      <div className="absolute inset-0
                        bg-black/0 transition-colors
                        duration-300
                        group-hover:bg-black/10"
                      />

                      {/* Hover arrow */}
                      <div className="absolute inset-0
                        hidden items-center
                        justify-center md:flex">

                        <span className="flex h-11 w-11
                          translate-y-3 items-center
                          justify-center rounded-full
                          bg-white text-primary
                          opacity-0 shadow-md
                          transition-all duration-300
                          group-hover:translate-y-0
                          group-hover:opacity-100
                          group-focus-visible:translate-y-0
                          group-focus-visible:opacity-100">

                          <ArrowUpRight size={22} />

                        </span>

                      </div>

                    </div>

                    {/* Category information */}
                    <h3 className="mt-5 font-serif
                      text-lg font-medium
                      text-heading
                      transition-colors duration-300
                      group-hover:text-primary
                      md:text-xl">

                      {category.name}

                    </h3>

                    <p className="mt-2 text-xs
                      leading-relaxed text-muted
                      md:text-sm">

                      {category.description}

                    </p>

                  </Link>

                </motion.div>

              </SwiperSlide>

            )
          )}

        </Swiper>

        {/* Slider navigation buttons */}
        <div className="mt-5 flex
          items-center justify-center gap-3">

          {/* Previous button */}
          <button
            type="button"
            onClick={() =>
              swiperRef.current?.slidePrev()
            }
            disabled={isBeginning}
            aria-label="Previous categories"
            className="flex h-11 w-11
              items-center justify-center
              rounded-full border border-primary
              text-primary transition-colors
              duration-300
              hover:bg-primary hover:text-white
              disabled:cursor-not-allowed
              disabled:opacity-30
              disabled:hover:bg-transparent
              disabled:hover:text-primary"
          >
            <ArrowLeft size={20} />
          </button>

          {/* Next button */}
          <button
            type="button"
            onClick={() =>
              swiperRef.current?.slideNext()
            }
            disabled={isEnd}
            aria-label="Next categories"
            className="flex h-11 w-11
              items-center justify-center
              rounded-full border border-primary
              text-primary transition-colors
              duration-300
              hover:bg-primary hover:text-white
              disabled:cursor-not-allowed
              disabled:opacity-30
              disabled:hover:bg-transparent
              disabled:hover:text-primary"
          >
            <ArrowRight size={20} />
          </button>

        </div>

        {/* View all categories button */}
        <div className="mt-8 flex justify-center">

          <Link
            to="/products"
            className="group inline-flex
              items-center gap-3
              border-b border-primary
              pb-2 text-sm font-medium
              text-primary"
          >
            Explore All Categories

            <ArrowRight
              size={17}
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
