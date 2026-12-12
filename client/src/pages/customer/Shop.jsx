import { Link } from "react-router-dom";
import { ArrowRight, Sun, ShoppingBag, Heart, Package, UserRound, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import useAuth from "../../hooks/useAuth";
import { furnitureCategories } from "../../data/furnitureCategories";
import ShopProductCard from "../../components/common/ShopProductCard";
import usePublicProducts from "../../hooks/usePublicProducts";

function ShopSectionHeading({
  subtitle,
  title,
  description,
  link,
  linkText = "View all",
}) {
  return (
    <div className="mb-7 flex flex-wrap
      items-end justify-between gap-4 md:mb-9">

      <div>

        {subtitle && (
          <p className="mb-2 text-[11px]
            font-medium uppercase
            tracking-[0.2em] text-muted">
            {subtitle}
          </p>
        )}

        <h2 className="font-serif text-3xl
          text-heading md:text-4xl">
          {title}
        </h2>

        {description && (
          <p className="mt-3 max-w-xl
            text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}

      </div>

      {link && (
        <Link
          to={link}
          className="group flex items-center gap-2
            text-sm font-medium text-primary
            hover:underline"
        >
          {linkText}

          <ArrowRight
            size={18}
            className="transition-transform
              group-hover:translate-x-1"
          />
        </Link>
      )}

    </div>
  );
}

export default function Shop() {
  const {
    products,
    loading,
    error,
  } = usePublicProducts();

  // Get new arrival products

  const newArrivals = products
    .filter((product) => product.isNew)
    .sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    )
    .slice(0, 4);

  // Get best-selling products

  const bestSellers = products
    .filter((product) => product.isBestSeller)
    .slice(0, 4);

  return (
    <div className="w-full space-y-12
      md:space-y-16 lg:space-y-20">

      {/* Welcome and shopping hero */}

      <div className="space-y-7">

        <ShopWelcome />

        <ShopHero />

      </div>

      {/* Quick customer navigation */}

      <ShopQuickLinks />

      {/* Furniture categories */}

      <ShopCategories />

      {error && (
        <p
          role="alert"
          className="rounded-xl border
            border-red-200 bg-red-50
            p-5 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {loading && (
        <p
          role="status"
          className="text-sm text-muted"
        >
          Loading products...
        </p>
      )}

      {/* New arrivals */}

      <ShopProductSection
  subtitle="Fresh in store"
  title="New Arrivals"
  description="Discover the latest additions to our thoughtfully curated collection."
  products={newArrivals}
  link="/products?collection=new-arrivals&sort=newest"
/>

      {/* Featured collection */}

      <ShopCollectionBanner />

      {/* Best-selling products */}

      <ShopProductSection
        subtitle="Customer favourites"
        title="Best Sellers"
        description="Discover featured pieces from our furniture collection."
        products={bestSellers}
        link="/products?collection=best-sellers"
      />

    </div>
  );
}
function ShopWelcome() {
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
function ShopHero() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 25 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.1 }}
      className="grid overflow-hidden
        rounded-2xl bg-primary lg:grid-cols-2"
    >

      {/* Hero content */}

      <div className="flex min-h-[340px]
        flex-col justify-center
        px-7 py-12 text-white
        sm:px-12 lg:min-h-[440px]
        xl:px-16 xl:py-16">

        <p className="text-[11px] font-medium
          uppercase tracking-[0.25em]
          text-white/70">
          The Velora Collection
        </p>

        <div className="my-6 h-px
          w-12 bg-white/50" />

        <h2 className="max-w-xl font-serif
          text-4xl leading-[1.15]
          sm:text-5xl xl:text-6xl">
          A home that feels like you.
        </h2>

        <p className="mt-6 max-w-md
          text-sm leading-relaxed
          text-white/75 sm:text-base">
          Thoughtfully crafted furniture
          that brings comfort, character
          and beauty into everyday living.
        </p>

        <div className="mt-8 flex flex-wrap
          items-center gap-4">

          <Link
            to="/products"
            className="group inline-flex items-center
              gap-3 rounded-lg bg-white
              px-6 py-4 text-sm font-semibold
              text-primary transition-colors
              hover:bg-soft-green"
          >
            Explore collection

            <ArrowRight
              size={18}
              className="transition-transform
                group-hover:translate-x-1"
            />
          </Link>

          <Link
  to="/products?collection=new-arrivals&sort=newest"
  className="text-sm font-medium
    text-white/90 hover:underline"
>
  New arrivals
</Link>

        </div>

      </div>

      {/* Hero image */}

      <div className="group relative
        min-h-[280px] overflow-hidden
        sm:min-h-[360px] lg:min-h-[440px]">

        <img
          src="/images/shop/shop-hero.jpg"
          alt="Beautiful living room with a cream sofa and natural wooden furniture"
          fetchPriority="high"
          className="absolute inset-0
            h-full w-full object-cover
            transition-transform duration-700
            group-hover:scale-105
            motion-reduce:transform-none"
        />

        <div className="absolute inset-0
          bg-gradient-to-t
          from-black/25 to-transparent" />

        <div className="absolute bottom-5
          right-5 rounded-lg bg-white/90
          px-4 py-3 backdrop-blur-sm">

          <p className="text-[10px]
            uppercase tracking-widest text-muted">
            Inspired living
          </p>

          <p className="mt-1 font-serif
            text-lg text-heading">
            Comfort meets design.
          </p>

        </div>

      </div>

    </motion.section>
  );
}

const quickLinks = [
  {
    title: "Browse Products",
    description: "Explore our collection",
    icon: ShoppingBag,
    path: "/products",
  },
  {
    title: "My Wishlist",
    description: "Your favourite pieces",
    icon: Heart,
    path: "/wishlist",
  },
  {
    title: "My Orders",
    description: "View your purchases",
    icon: Package,
    path: "/orders",
  },
  {
    title: "My Account",
    description: "Manage your profile",
    icon: UserRound,
    path: "/account",
  },
];
function ShopQuickLinks() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Quick shopping links"
      className="grid grid-cols-2 gap-3
        md:gap-5 lg:grid-cols-4"
    >
      {quickLinks.map((item, index) => {
        const Icon = item.icon;

        return (
          <motion.div
            key={item.path}
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.5,
              delay: reduceMotion ? 0 : index * 0.08,
            }}
            className="h-full"
          >

            <Link
              to={item.path}
              className="group flex h-full
                flex-col rounded-xl
                border border-border bg-white
                p-4 transition-all duration-300
                hover:-translate-y-1
                hover:border-primary/30
                hover:shadow-md
                motion-reduce:transform-none
                sm:p-6"
            >

              <div className="flex items-center
                justify-between gap-2">

                <div className="flex h-11 w-11
                  items-center justify-center
                  rounded-full bg-soft-green
                  text-primary transition-colors
                  group-hover:bg-primary
                  group-hover:text-white">

                  <Icon size={22} strokeWidth={1.6} />

                </div>

                <ArrowUpRight
                  size={19}
                  className="text-muted
                    transition-colors
                    group-hover:text-primary"
                />

              </div>

              <h3 className="mt-5 text-sm
                font-semibold text-heading
                sm:text-base">
                {item.title}
              </h3>

              <p className="mt-2 text-xs
                leading-relaxed text-muted
                sm:text-sm">
                {item.description}
              </p>

            </Link>

          </motion.div>
        );
      })}
    </section>
  );
}
function ShopCategories() {
  const reduceMotion = useReducedMotion();

  return (
    <section>

      <ShopSectionHeading
        subtitle="Find your style"
        title="Shop by Category"
        description="Explore furniture designed for every corner of your home."
        link="/products"
        linkText="Explore all"
      />

      <div className="grid grid-cols-2
        gap-x-4 gap-y-7 sm:grid-cols-4
        lg:grid-cols-8 lg:gap-4">

        {furnitureCategories.map((category, index) => (

          <motion.div
            key={category.slug}
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 25 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.5,
              delay: reduceMotion
                ? 0
                : (index % 4) * 0.08,
            }}
          >

            <Link
              to={`/products?type=${encodeURIComponent(category.slug)}`}
              className="group block"
            >

              <div className="relative aspect-square
                overflow-hidden rounded-xl
                bg-soft-green">

                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full
                    object-cover transition-transform
                    duration-500
                    group-hover:scale-110
                    motion-reduce:transform-none"
                />

                <div className="absolute bottom-2
                  right-2 flex h-8 w-8
                  items-center justify-center
                  rounded-full bg-white/90
                  text-primary transition-colors
                  group-hover:bg-primary
                  group-hover:text-white">

                  <ArrowUpRight size={16} />

                </div>

              </div>

              <h3 className="mt-3 text-center
                text-sm font-medium text-heading
                transition-colors
                group-hover:text-primary">

                {category.name}

              </h3>

            </Link>

          </motion.div>

        ))}

      </div>

    </section>
  );
}
function ShopProductSection({
  subtitle,
  title,
  description,
  products = [],
  link = "/products",
}) {
  const reduceMotion = useReducedMotion();

  if (products.length === 0) {
    return null;
  }

  return (
    <section>

      <ShopSectionHeading
        subtitle={subtitle}
        title={title}
        description={description}
        link={link}
        linkText="View all"
      />

      <div className="grid grid-cols-2
        gap-3 md:gap-6 lg:grid-cols-4">

        {products.map((product, index) => (

          <motion.div
            key={product.id}
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 30 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.5,
              delay: reduceMotion
                ? 0
                : (index % 4) * 0.1,
            }}
            className="h-full"
          >

            <ShopProductCard
              product={product}
            />

          </motion.div>

        ))}

      </div>

    </section>
  );
}
function ShopCollectionBanner() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 30 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7 }}
      className="grid overflow-hidden
        rounded-2xl bg-soft-green
        lg:grid-cols-2"
    >

      {/* Collection image */}

      <div className="group relative
        min-h-[260px] overflow-hidden
        sm:min-h-[340px]">

        <img
          src="/images/shop/dining-collection.jpg"
          alt="Elegant wooden dining table with upholstered dining chairs"
          loading="lazy"
          className="absolute inset-0 h-full
            w-full object-cover
            transition-transform duration-700
            group-hover:scale-105
            motion-reduce:transform-none"
        />

      </div>

      {/* Collection content */}

      <div className="flex flex-col
        justify-center px-7 py-10
        sm:px-12 xl:px-16">

        <p className="text-[11px]
          font-medium uppercase
          tracking-[0.2em] text-muted">
          The Dining Collection
        </p>

        <h2 className="mt-4 font-serif
          text-4xl leading-tight
          text-heading xl:text-5xl">
          Gather beautifully.
        </h2>

        <p className="mt-5 max-w-md
          text-sm leading-relaxed
          text-muted sm:text-base">
          Create a space for shared meals,
          meaningful conversations and
          unforgettable moments.
          Discover dining furniture designed
          to bring people together.
        </p>

        <div className="mt-7">

          <Link
            to="/products?category=dining-room"
            className="group inline-flex
              items-center gap-3 rounded-lg
              bg-primary px-6 py-4
              text-sm font-medium text-white
              transition-colors hover:bg-heading"
          >
            Explore dining

            <ArrowRight
              size={18}
              className="transition-transform
                group-hover:translate-x-1"
            />

          </Link>

        </div>

      </div>

    </motion.section>
  );
}
