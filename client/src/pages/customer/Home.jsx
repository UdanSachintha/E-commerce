

import {
  useRef,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  Swiper,
  SwiperSlide,
} from "swiper/react";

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

import {
  motion,
} from "framer-motion";

import {
  banners,
} from "../../data/banners";

import "swiper/css";

import "swiper/css/pagination";

import "swiper/css/effect-fade";

import {
  useReducedMotion,
} from "framer-motion";

import {
  services,
} from "../../data/services";

import {
  ArrowUpRight,
} from "lucide-react";

import SectionHeading from "../../components/common/SectionHeading";

import {
  rooms,
} from "../../data/rooms";

import {
  Scrollbar,
} from "swiper/modules";

import {
  furnitureCategories,
} from "../../data/furnitureCategories";

import "swiper/css/scrollbar";

import ProductPreviewCard from "../../components/customer/ProductPreviewCard";

import {
  featuredProducts,
} from "../../data/featuredProducts";

import useAuth from "../../hooks/useAuth";

import CollectionCard from "../../components/customer/CollectionCard";

import {
  collections,
} from "../../data/collections";

export default function Home() {
  return (
    <main>

      <HeroSlider />

      <ServiceHighlights />

      <ShopByRoom />

      <ShopByCategory />

      <FeaturedProducts />

      <ProductCollections />

    </main>
  );
}

function HeroSlider() {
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

function ServiceHighlights() {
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

function ShopByRoom() {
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

function ShopByCategory() {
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

function FeaturedProducts() {
  const reduceMotion = useReducedMotion();
  const { user, loading } = useAuth();

  return (
    <section
      aria-label="Featured products"
      className="bg-background pt-16 pb-8
        md:pt-24 md:pb-12"
    >

      <div className="mx-auto max-w-[1440px]
        px-5 md:px-12">

        {/* Section heading */}
        <SectionHeading
          subtitle="Handpicked for your home"
          title="Featured Products"
          description="Discover thoughtfully crafted
            pieces that bring comfort, character
            and beauty to your home."
        />

        {/* Featured product grid */}
        <div
          className="grid grid-cols-2
            gap-4 md:gap-6 lg:grid-cols-4"
        >

          {featuredProducts.map((product, index) => (

            <motion.div
              key={product.id}
              className="h-full"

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

              <ProductPreviewCard product={product} />

            </motion.div>

          ))}

        </div>

        {/* Authentication call to action */}
        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 30 }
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
            duration: reduceMotion ? 0 : 0.7,
          }}

          className="mx-auto mt-12 max-w-xl
            text-center md:mt-16"
        >

          <h3 className="font-serif text-2xl
            text-heading md:text-3xl">

            Your dream home starts here.

          </h3>

          <p className="mt-3 text-sm
            leading-relaxed text-muted md:text-base">

            Discover our complete furniture collection
            and find pieces that make your house a home.

          </p>

          {!loading && (
            <>

              {/* Guest visitor */}
              {!user && (
                <>

                  <Link
                    to="/login"
                    className="group mt-6 inline-flex
                      items-center gap-3 rounded-sm
                      bg-primary px-8 py-4
                      text-sm font-medium text-white
                      transition-colors duration-300
                      hover:bg-heading"
                  >

                    Sign In to Shop

                    <ArrowRight
                      size={18}
                      className="transition-transform
                        duration-300
                        group-hover:translate-x-1
                        motion-reduce:transform-none"
                    />

                  </Link>

                  <p className="mt-5 text-sm text-muted">

                    New to Velora?{" "}

                    <Link
                      to="/register"
                      className="font-medium text-primary
                        underline underline-offset-4"
                    >
                      Create an account
                    </Link>

                  </p>

                </>
              )}

              {/* Authenticated customer */}
              {user?.role === "customer" && (
                <Link
                  to="/products"
                  className="mt-6 inline-flex
                    items-center gap-3 rounded-sm
                    bg-primary px-8 py-4
                    text-sm font-medium text-white
                    hover:bg-heading"
                >

                  Explore Full Collection

                  <ArrowRight size={18} />

                </Link>
              )}

              {/* Authenticated administrator */}
              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  className="mt-6 inline-flex
                    items-center gap-3 rounded-sm
                    bg-primary px-8 py-4
                    text-sm font-medium text-white
                    hover:bg-heading"
                >

                  Go to Admin Dashboard

                  <ArrowRight size={18} />

                </Link>
              )}

            </>
          )}

        </motion.div>

      </div>

    </section>
  );
}

function ProductCollections() {
  return (
    <section
      aria-label="Furniture collections"
      className="overflow-hidden
        bg-background pt-8 pb-16
        md:pt-12 md:pb-24"
    >

      <div
        className="mx-auto max-w-[1440px]
          px-5 md:px-12"
      >

        {/* Section heading */}
        <SectionHeading
          subtitle="Designed for beautiful living"
          title="Discover Our Collections"
          description="Thoughtfully curated collections
            for the spaces you love and the way
            you live."
        />

        {/* Collection cards */}
        <div className="flex flex-col gap-8 md:gap-12">

          {collections.map((collection) => (

            <CollectionCard
              key={collection.id}
              collection={collection}
            />

          ))}

        </div>

      </div>

    </section>
  );
}
