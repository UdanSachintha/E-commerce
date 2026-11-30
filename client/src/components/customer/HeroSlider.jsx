
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Swiper, SwiperSlide } from "swiper/react";

import {
  Autoplay,
  Pagination,
  EffectFade,
  A11y,
} from "swiper/modules";

import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
} from "lucide-react";

import { motion } from "framer-motion";

import { banners } from "../../data/banners";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

export default function HeroSlider() {
  const swiperRef = useRef(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const toggleAutoplay = () => {
    if (!swiperRef.current) return;

    if (isPaused) {
      swiperRef.current.autoplay.start();
    } else {
      swiperRef.current.autoplay.stop();
    }

    setIsPaused(!isPaused);
  };

  return (
    <section
      className="hero-slider relative w-full overflow-hidden"
      aria-label="Featured furniture collections"
    >
      <Swiper
        modules={[
          Autoplay,
          Pagination,
          EffectFade,
          A11y,
        ]}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        onSlideChange={(swiper) => {
          setActiveSlide(swiper.realIndex);
        }}
        slidesPerView={1}
        loop={true}
        speed={1000}
        effect="fade"
        fadeEffect={{
          crossFade: true,
        }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        pagination={{
          clickable: true,
        }}
        className="w-full"
      >
        {banners.map((banner, index) => (
          <SwiperSlide key={banner.id}>

            <div className="relative flex
              min-h-[500px] items-center
              md:min-h-[600px]
              lg:min-h-[680px]">

              {/* Background image */}
              <img
                src={banner.image}
                alt={banner.alt}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={
                  index === 0 ? "high" : "auto"
                }
                className="absolute inset-0
                  h-full w-full object-cover"
              />

              {/* Dark gradient overlay */}
              <div className="absolute inset-0
                bg-gradient-to-r
                from-black/75
                via-black/35
                to-black/10"
              />

              {/* Promotional content */}
              <div className="relative z-10
                mx-auto w-full max-w-[1440px]
                px-12 py-24 md:px-20 lg:px-28">

                <motion.div
                  initial={{
                    opacity: 0,
                    y: 30,
                  }}
                  animate={{
                    opacity:
                      activeSlide === index ? 1 : 0,
                    y:
                      activeSlide === index ? 0 : 30,
                  }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2,
                  }}
                  className="max-w-[650px]"
                >

                  {/* Collection name */}
                  <p className="mb-5 text-xs
                    font-medium tracking-[0.25em]
                    text-white/90 md:text-sm">

                    {banner.subtitle}

                  </p>

                  {/* Main heading */}
                  <h1 className="font-serif
                    text-4xl leading-[1.15]
                    text-white sm:text-5xl
                    lg:text-7xl">

                    {banner.title}

                  </h1>

                  {/* Description */}
                  <p className="mt-6 max-w-lg
                    text-sm leading-relaxed
                    text-white/90 md:text-lg">

                    {banner.description}

                  </p>

                  {/* Collection button */}
                  <Link
                    to={banner.link}
                    className="group mt-8
                      inline-flex items-center
                      gap-4 rounded-sm bg-primary
                      px-7 py-4 text-sm
                      font-medium text-white
                      transition-colors duration-300
                      hover:bg-[#17382D]"
                  >
                    {banner.buttonText}

                    <ArrowRight
                      size={18}
                      className="transition-transform
                        duration-300
                        group-hover:translate-x-1"
                    />
                  </Link>

                </motion.div>
              </div>

            </div>

          </SwiperSlide>
        ))}
      </Swiper>

      {/* Previous button */}
      <button
        type="button"
        onClick={() =>
          swiperRef.current?.slidePrev()
        }
        aria-label="Previous slide"
        className="absolute left-2 top-1/2
          z-20 flex h-9 w-9
          -translate-y-1/2 items-center
          justify-center rounded-full
          border border-white/50
          bg-black/10 text-white
          backdrop-blur-sm transition-all
          hover:bg-white hover:text-primary
          md:left-5 md:h-12 md:w-12"
      >
        <ArrowLeft size={20} />
      </button>

      {/* Next button */}
      <button
        type="button"
        onClick={() =>
          swiperRef.current?.slideNext()
        }
        aria-label="Next slide"
        className="absolute right-2 top-1/2
          z-20 flex h-9 w-9
          -translate-y-1/2 items-center
          justify-center rounded-full
          border border-white/50
          bg-black/10 text-white
          backdrop-blur-sm transition-all
          hover:bg-white hover:text-primary
          md:right-5 md:h-12 md:w-12"
      >
        <ArrowRight size={20} />
      </button>

      {/* Pause and resume autoplay */}
      <button
        type="button"
        onClick={toggleAutoplay}
        aria-label={
          isPaused
            ? "Resume slideshow"
            : "Pause slideshow"
        }
        className="absolute bottom-5 right-5
          z-20 flex h-10 w-10
          items-center justify-center
          rounded-full border border-white/50
          bg-black/20 text-white
          backdrop-blur-sm
          hover:bg-white hover:text-primary"
      >
        {isPaused ? (
          <Play size={17} />
        ) : (
          <Pause size={17} />
        )}
      </button>

      {/* Slide counter */}
      <div className="absolute bottom-7
        left-6 z-20 text-sm
        tracking-widest text-white
        md:left-12">

        {String(activeSlide + 1).padStart(2, "0")}
        {" / "}
        {String(banners.length).padStart(2, "0")}

      </div>

    </section>
  );
}
