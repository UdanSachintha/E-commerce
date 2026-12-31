import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import { Search, Heart, ShoppingBag, ChevronDown, Menu, X, Mail, ArrowUp } from "lucide-react";
import BrandLogo from "../shared/components/BrandLogo";
import MegaMenu from "../features/catalog/components/MegaMenu";
import AccountMenu from "../shared/components/AccountMenu";
import useAuth from "../features/auth/hooks/useAuth";
import { getAuthRedirect } from "../features/auth/utils/authRedirect";
import { categories } from "../features/catalog/data/categories";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";
import { motion, useReducedMotion } from "framer-motion";
import { exploreLinks, companyLinks, supportLinks } from "../shared/data/footerLinks";

function Navbar() {
  const [searchTerm, setSearchTerm] = useState("");

  const [activeCategory, setActiveCategory] =
    useState(null);

  const [mobileMenu, setMobileMenu] =
    useState(false);

  const [mobileCategory, setMobileCategory] =
    useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading } = useAuth();
  const homePath = getAuthRedirect(user);

  const closeTimer = useRef(null);

  // Return the correct shopping destination
  const getShoppingPath = (path) => {
    if (user?.role === "admin") {
      return "/admin";
    }

    if (user?.role === "customer") {
      return path;
    }

    return "/login";
  };

  // Cancel any pending menu close
  const cancelClose = () => {
    if (closeTimer.current !== null) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  // Automatically open dropdown
  const openDropdown = (category) => {
    cancelClose();
    setActiveCategory(category);
  };

  // Close dropdown immediately
  const closeDropdown = () => {
    cancelClose();
    setActiveCategory(null);
  };

  // Close dropdown after a small delay
  const scheduleClose = () => {
    cancelClose();

    closeTimer.current = setTimeout(() => {
      setActiveCategory(null);
      closeTimer.current = null;
    }, 180);
  };

  // Close menus after navigation
  useEffect(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = null;

    setActiveCategory(null);
    setMobileMenu(false);
    setMobileCategory(null);
  }, [location.pathname, location.search, location.hash]);

  // Clean up timer when component unmounts
  useEffect(() => {
    return () => {
      clearTimeout(closeTimer.current);
    };
  }, []);

  // Handle product search
  const handleSearch = (e) => {
    e.preventDefault();

    const query = searchTerm.trim();

    if (!query || loading) return;

    navigate(
      getShoppingPath(
        `/products?search=${encodeURIComponent(query)}`
      )
    );

    setSearchTerm("");
  };

  // Handle mobile category dropdown
  const toggleMobileCategory = (slug) => {
    setMobileCategory((previous) =>
      previous === slug ? null : slug
    );
  };

  const selectedCategory = categories.find(
    (category) => category.slug === activeCategory
  );

  return (
    <header
      className="relative z-40 bg-white"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          closeDropdown();
          setMobileMenu(false);
          setMobileCategory(null);
        }
      }}
    >

      {/* Announcement bar */}
      {/* <div
        className="bg-primary px-4 py-2.5
          text-center text-[11px] tracking-wide
          text-white sm:text-xs"
      >
        Beautiful furniture. Inspired living.
      </div> */}

      {/* Main navigation header */}
      <div
        className="mx-auto flex max-w-[1440px]
          items-center justify-between
          gap-4 px-4 py-5 md:px-12"
      >

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={
            mobileMenu ? "Close menu" : "Open menu"
          }
          aria-expanded={mobileMenu}
          onClick={() => setMobileMenu(!mobileMenu)}
          className="shrink-0 text-primary lg:hidden"
        >
          {mobileMenu ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>

        {/* Premium logo */}
        <BrandLogo />

        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          className="hidden w-full max-w-md
            items-center gap-3 border-b
            border-border px-2 py-2.5 md:flex"
        >

          <Search
            size={20}
            strokeWidth={1.5}
            className="shrink-0 text-muted"
          />

          <input
            type="search"
            aria-label="Search furniture"
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
            placeholder="Find your perfect piece..."
            className="min-w-0 flex-1
              bg-transparent text-sm
              text-heading outline-none
              placeholder:text-muted"
          />

          <button
            type="submit"
            disabled={loading}
            className="text-xs font-medium
              uppercase tracking-wider
              text-primary disabled:opacity-50"
          >
            Search
          </button>

        </form>

        {/* Account and shopping icons */}
        <div
          className="flex shrink-0
            items-center gap-3 sm:gap-5"
        >

          <AccountMenu />

          <Link
            to={getShoppingPath("/wishlist")}
            aria-label="Wishlist"
            className="hidden text-primary
              transition-colors hover:text-heading
              sm:block"
          >
            <Heart size={23} strokeWidth={1.5} />
          </Link>

          <Link
            to={getShoppingPath("/cart")}
            aria-label="Shopping cart"
            className="relative text-primary"
          >
            <ShoppingBag
              size={23}
              strokeWidth={1.5}
            />

            <span
              className="absolute -right-2
                -top-2 flex h-4 w-4
                items-center justify-center
                rounded-full bg-primary
                text-[9px] text-white"
            >
              0
            </span>

          </Link>

        </div>

      </div>

      {/* Mobile search */}
      <form
        onSubmit={handleSearch}
        className="mx-4 mb-4 flex
          items-center gap-3 rounded-sm
          border border-border px-3 py-3
          md:hidden"
      >

        <Search
          size={19}
          className="shrink-0 text-muted"
        />

        <input
          type="search"
          aria-label="Search furniture"
          value={searchTerm}
          onChange={(e) =>
            setSearchTerm(e.target.value)
          }
          placeholder="Search furniture..."
          className="min-w-0 flex-1
            text-sm text-heading outline-none"
        />

        <button
          type="submit"
          disabled={loading}
          className="text-xs font-medium
            text-primary disabled:opacity-50"
        >
          Search
        </button>

      </form>

      {/* Desktop navigation */}
      <nav
        aria-label="Main navigation"
        onMouseEnter={cancelClose}
        onMouseLeave={scheduleClose}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            closeDropdown();
          }
        }}
        className="relative hidden
          border-y border-border lg:block"
      >

        <div
          className="mx-auto flex max-w-[1440px]
            items-center justify-center
            gap-6 px-8 xl:gap-9"
        >

          <Link
            to="/"
            onMouseEnter={closeDropdown}
            onFocus={closeDropdown}
            className="py-5 text-sm font-medium
              text-heading hover:text-primary"
          >
            Home
          </Link>

          <Link
            to={getShoppingPath("/products")}
            onMouseEnter={closeDropdown}
            onFocus={closeDropdown}
            className="py-5 text-sm font-medium
              text-heading hover:text-primary"
          >
            Shop All
          </Link>

          {/* Hover-activated categories */}
          {categories.map((category) => (

            <button
              key={category.slug}
              type="button"

              onMouseEnter={() =>
                openDropdown(category.slug)
              }

              onClick={() => {
                if (activeCategory === category.slug) {
                  closeDropdown();
                } else {
                  openDropdown(category.slug);
                }
              }}

              aria-expanded={
                activeCategory === category.slug
              }

              aria-controls="desktop-mega-menu"

              className={`relative flex
                items-center gap-1.5 py-5
                text-sm font-medium
                transition-colors duration-300
                ${
                  activeCategory === category.slug
                    ? "text-primary"
                    : "text-heading hover:text-primary"
                }`}
            >

              {category.name}

              <ChevronDown
                size={15}
                className={`transition-transform
                  duration-300
                  ${
                    activeCategory === category.slug
                      ? "rotate-180"
                      : ""
                  }`}
              />

              {/* Animated underline */}
              <span
                className={`absolute bottom-0
                  left-0 h-[2px] bg-primary
                  transition-all duration-300
                  ${
                    activeCategory === category.slug
                      ? "w-full"
                      : "w-0"
                  }`}
              />

            </button>

          ))}

          <a
            href="/#brand-story"
            onMouseEnter={closeDropdown}
            onFocus={closeDropdown}
            className="py-5 text-sm font-medium
              text-heading hover:text-primary"
          >
            Our Story
          </a>

        </div>

        {/* Desktop Mega Menu */}
        <div
          id="desktop-mega-menu"
          onMouseEnter={cancelClose}
        >

          {selectedCategory && (

            <MegaMenu
              key={selectedCategory.slug}
              category={selectedCategory}
              getShoppingPath={getShoppingPath}
              onClose={closeDropdown}
            />

          )}

        </div>

      </nav>

      {/* Mobile navigation menu */}
      {mobileMenu && (

        <nav
          aria-label="Mobile navigation"
          className="absolute left-0 top-full
            z-50 max-h-[70vh] w-full
            overflow-y-auto border-t
            border-border bg-white
            px-5 py-5 shadow-xl lg:hidden"
        >

          <Link
            to="/"
            onClick={() => setMobileMenu(false)}
            className="block border-b
              border-border py-4
              text-sm font-medium text-heading"
          >
            Home
          </Link>

          <Link
            to={getShoppingPath("/products")}
            onClick={() => setMobileMenu(false)}
            className="block border-b
              border-border py-4
              text-sm font-medium text-heading"
          >
            Shop All
          </Link>

          {categories.map((category) => (

            <div
              key={category.slug}
              className="border-b border-border"
            >

              <button
                type="button"
                aria-expanded={
                  mobileCategory === category.slug
                }
                onClick={() =>
                  toggleMobileCategory(category.slug)
                }
                className="flex w-full
                  items-center justify-between
                  py-4 text-sm font-medium
                  text-heading"
              >

                {category.name}

                <ChevronDown
                  size={18}
                  className={`transition-transform
                    ${
                      mobileCategory === category.slug
                        ? "rotate-180"
                        : ""
                    }`}
                />

              </button>

              {mobileCategory === category.slug && (

                <div
                  className="mb-4 space-y-1
                    rounded-sm bg-background p-3"
                >

                  <Link
                    to={getShoppingPath(
                      `/products?category=${category.slug}`
                    )}
                    onClick={() => setMobileMenu(false)}
                    className="block px-3 py-2
                      text-sm font-semibold
                      text-primary"
                  >
                    View All {category.name}
                  </Link>

                  {category.items.map((item) => (

                    <Link
                      key={item}
                      to={getShoppingPath(
                        `/products?category=${
                          category.slug
                        }&subcategory=${
                          encodeURIComponent(item)
                        }`
                      )}
                      onClick={() =>
                        setMobileMenu(false)
                      }
                      className="block rounded-sm
                        px-3 py-2 text-sm
                        text-muted hover:bg-soft-green
                        hover:text-primary"
                    >
                      {item}
                    </Link>

                  ))}

                </div>

              )}

            </div>

          ))}

          <Link
            to={getShoppingPath("/wishlist")}
            onClick={() => setMobileMenu(false)}
            className="block border-b
              border-border py-4 text-sm
              font-medium text-heading"
          >
            Wishlist
          </Link>

          <a
            href="/#brand-story"
            onClick={() => setMobileMenu(false)}
            className="block py-4 text-sm
              font-medium text-heading"
          >
            Our Story
          </a>

        </nav>

      )}

    </header>
  );
}

function Footer() {
  const { user, loading } = useAuth();

  const reduceMotion = useReducedMotion();

  const currentYear = new Date().getFullYear();

  // Navigate according to authentication status
  const getShoppingPath = (path) => {
    if (user?.role === "admin") {
      return "/admin";
    }

    if (user?.role === "customer") {
      return path;
    }

    return "/login";
  };

  // Scroll to the top of the page
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  // Common footer link styling
  const linkClass =
    "text-sm text-white/70 transition-colors " +
    "duration-300 hover:text-white";

  return (
    <footer className="bg-primary text-white">

      {/* Main footer */}
      <div
        className="mx-auto max-w-[1440px]
          px-5 py-14 md:px-12 md:py-16"
      >

        <div
          className="grid grid-cols-2
            gap-x-6 gap-y-12
            lg:grid-cols-[1.5fr_1fr_1fr_1fr]
            lg:gap-12"
        >

          {/* Column 1 - Brand information */}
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
              amount: 0.2,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
            className="col-span-2 lg:col-span-1"
          >

            {/* Logo */}
            <BrandLogo variant="light" />

            {/* Brand description */}
            <p
              className="mt-5 max-w-sm text-sm
                leading-relaxed text-white/70"
            >
              Thoughtfully designed furniture
              for beautiful everyday living.
              Discover timeless pieces that make
              your house feel like home.
            </p>

            {/* Brand tagline */}
            <p
              className="mt-5 font-serif
                text-lg italic text-white/90"
            >
              Make room for better living.
            </p>

            {/* Social media preview */}
            <div className="mt-6 flex gap-3">

              {[
                { Icon: FaFacebookF, name: "Facebook" },
                { Icon: FaInstagram, name: "Instagram" },
                { Icon: Mail, name: "Email" },
              ].map(({ Icon, name }) => (

                <span
                  key={name}
                  title={`${name} — Coming soon`}
                  aria-label={`${name} coming soon`}
                  className="flex h-10 w-10
                    items-center justify-center
                    rounded-full border
                    border-white/30 text-white/80"
                >
                  <Icon
                    size={18}
                    aria-hidden="true"
                  />
                </span>

              ))}

            </div>

            <p className="mt-3 text-xs text-white/60">
              Social channels coming soon.
            </p>

          </motion.div>

          {/* Column 2 - Explore */}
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
              amount: 0.2,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
              delay: reduceMotion ? 0 : 0.1,
            }}
          >

            <h3
              className="text-base font-semibold
                text-white"
            >
              Explore
            </h3>

            <ul className="mt-5 space-y-4">

              {exploreLinks.map((item) => (
                <li key={item.label}>

                  {loading ? (
                    <span className="text-sm text-white/50">
                      {item.label}
                    </span>
                  ) : (
                    <Link
                      to={getShoppingPath(item.path)}
                      className={linkClass}
                    >
                      {item.label}
                    </Link>
                  )}

                </li>
              ))}

            </ul>

          </motion.div>

          {/* Column 3 - Company */}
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
              amount: 0.2,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
              delay: reduceMotion ? 0 : 0.2,
            }}
          >

            <h3
              className="text-base font-semibold
                text-white"
            >
              Company
            </h3>

            <ul className="mt-5 space-y-4">

              {companyLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.path}
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                </li>
              ))}

              {/* Guest navigation */}
              {!loading && !user && (
                <>
                  <li>
                    <Link
                      to="/login"
                      className={linkClass}
                    >
                      Sign In
                    </Link>
                  </li>

                  <li>
                    <Link
                      to="/register"
                      className={linkClass}
                    >
                      Create Account
                    </Link>
                  </li>
                </>
              )}

              {/* Customer navigation */}
              {!loading &&
                user?.role === "customer" && (
                  <>
                    <li>
                      <Link
                        to="/account"
                        className={linkClass}
                      >
                        My Account
                      </Link>
                    </li>

                    <li>
                      <Link
                        to="/orders"
                        className={linkClass}
                      >
                        My Orders
                      </Link>
                    </li>
                  </>
                )}

              {/* Admin navigation */}
              {!loading &&
                user?.role === "admin" && (
                  <li>
                    <Link
                      to="/admin"
                      className={linkClass}
                    >
                      Admin Dashboard
                    </Link>
                  </li>
                )}

            </ul>

          </motion.div>

          {/* Column 4 - Customer care */}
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
              amount: 0.2,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
              delay: reduceMotion ? 0 : 0.3,
            }}
            className="col-span-2 sm:col-span-1"
          >

            <h3
              className="text-base font-semibold
                text-white"
            >
              Customer Care
            </h3>

            <ul className="mt-5 space-y-4">

              {supportLinks.map((item) => (
                <li key={item.label}>
                  <span
                    title="Page coming soon"
                    className="text-sm text-white/60"
                  >
                    {item.label}
                  </span>
                </li>
              ))}

            </ul>

            <p className="mt-4 text-xs text-white/50">
              Support pages coming soon.
            </p>

          </motion.div>

        </div>

        {/* Bottom footer */}
        <div
          className="mt-14 flex flex-col
            items-center justify-between gap-5
            border-t border-white/20 pt-6
            md:flex-row"
        >

          {/* Copyright */}
          <p
            className="text-center text-xs
              text-white/65 md:text-left"
          >
            © {currentYear} Velora
            All rights reserved.
          </p>

          {/* Back to top button */}
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex
              items-center gap-3 text-xs
              text-white/80 transition-colors
              hover:text-white"
          >

            Back to top

            <span
              className="flex h-9 w-9
                items-center justify-center
                rounded-full border
                border-white/30
                transition-colors duration-300
                group-hover:bg-white
                group-hover:text-primary"
            >
              <ArrowUp size={16} />
            </span>

          </button>

        </div>

      </div>

    </footer>
  );
}

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">

      <Navbar />

      <div className="flex-1">
        <Outlet />
      </div>

      <Footer />

    </div>
  );
}
