import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation, NavLink, Link, Outlet } from "react-router-dom";
import { Search, X, Heart, ShoppingBag, ChevronDown, Menu, House, ChevronRight, Truck, ShieldCheck, Headset, ArrowUp } from "lucide-react";
import BrandLogo from "../shared/components/BrandLogo";
import AccountMenu from "../shared/components/AccountMenu";
import MegaMenu from "../features/catalog/components/MegaMenu";
import { categories } from "../features/catalog/data/categories";
import useScrollToTop from "../shared/hooks/useScrollToTop";
import useCart from "../features/cart/hooks/useCart";
import useWishlist from "../features/wishlist/hooks/useWishlist";
import NotificationBell from
  "../features/notifications/components/NotificationBell";

function ShopContainer({
  children,
  className = "",
}) {
  return (
    <div
      className={`mx-auto w-full max-w-[1440px]
        px-4 sm:px-6 lg:px-10 xl:px-12
        ${className}`}
    >
      {children}
    </div>
  );
}

function ShopSearchBar({
  onSearch,
  className = "",
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(
      location.search
    );

    setSearchTerm(
      location.pathname === "/products"
        ? params.get("search") || ""
        : ""
    );
  }, [location.pathname, location.search]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const keyword = searchTerm.trim();

    if (!keyword) return;

    navigate(
      `/products?search=${encodeURIComponent(keyword)}`
    );

    onSearch?.();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`flex w-full items-center
        gap-3 rounded-full border border-border
        bg-background p-1.5 pl-4
        transition-all duration-200
        focus-within:border-primary
        focus-within:ring-4
        focus-within:ring-primary/5
        ${className}`}
    >
      <Search
        size={21}
        strokeWidth={1.6}
        className="shrink-0 text-muted"
      />

      <input
        type="search"
        aria-label="Search products"
        placeholder="Find your perfect piece..."
        value={searchTerm}
        onChange={(event) =>
          setSearchTerm(event.target.value)
        }
        className="min-w-0 flex-1 bg-transparent
          py-2 text-sm text-heading outline-none
          placeholder:text-muted
          [&::-webkit-search-cancel-button]:hidden"
      />

      {searchTerm && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setSearchTerm("")}
          className="rounded-full p-1
            text-muted hover:text-primary"
        >
          <X size={17} />
        </button>
      )}

      <button
        type="submit"
        disabled={!searchTerm.trim()}
        aria-label="Search"
        className="flex shrink-0 items-center
          justify-center gap-2 rounded-full
          bg-primary px-4 py-2.5
          text-sm font-medium text-white
          transition-colors hover:bg-heading
          disabled:opacity-60 sm:px-5"
      >
        <Search size={17} />

        <span className="hidden sm:inline">
          Search
        </span>
      </button>
    </form>
  );
}

function ShopNavIcon({
  icon: Icon,
  label,
  to,
  count,
}) {
  return (
    <NavLink
      to={to}
      aria-label={
        count !== undefined
          ? `${label}, ${count} items`
          : label
      }
      className={({ isActive }) =>
        `group flex shrink-0 flex-col
        items-center justify-center gap-1
        rounded-lg px-2 py-2
        transition-colors
        ${
          isActive
            ? "bg-soft-green text-primary"
            : "text-heading hover:text-primary"
        }`
      }
    >
      <div className="relative">

        <Icon
          size={24}
          strokeWidth={1.6}
          aria-hidden="true"
          className="transition-transform
            group-hover:-translate-y-0.5"
        />

        {count !== undefined && (
          <span
            className="absolute -right-2.5
              -top-2 flex h-5 min-w-5
              items-center justify-center
              rounded-full bg-primary
              px-1 text-[10px] font-medium
              text-white"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}

      </div>

      <span className="hidden text-[11px] lg:block">
        {label}
      </span>

    </NavLink>
  );
}

function ShopNavbar() {
  const location = useLocation();

  const [activeCategory, setActiveCategory] =
    useState(null);

  const [mobileMenu, setMobileMenu] =
    useState(false);

  const [scrolled, setScrolled] =
    useState(false);
  
  const closeTimer = useRef(null);

  const selectedCategory = categories.find(
    (category) => category.slug === activeCategory
  );

  const currentCategory = new URLSearchParams(
    location.search
  ).get("category");

  // Cancel delayed dropdown closing

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  // Open category dropdown

  const openDropdown = (slug) => {
    cancelClose();
    setActiveCategory(slug);
  };

  // Close category dropdown

  const closeDropdown = () => {
    cancelClose();
    setActiveCategory(null);
  };

  // Add a small delay when leaving the menu

  const scheduleClose = () => {
    cancelClose();

    closeTimer.current = setTimeout(() => {
      setActiveCategory(null);
    }, 180);
  };

  const {
    totalItems,
    loading: cartLoading,
    error: cartError,
  } = useCart();

  const {
    totalItems: wishlistCount,
  } = useWishlist();
  // Close menus after navigation

  useEffect(() => {
    clearTimeout(closeTimer.current);
    setActiveCategory(null);
    setMobileMenu(false);
  }, [
    location.pathname,
    location.search,
  ]);

  // Add shadow when scrolling

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  // Close menus when pressing Escape

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        clearTimeout(closeTimer.current);
        setActiveCategory(null);
        setMobileMenu(false);
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      clearTimeout(closeTimer.current);
    };
  }, []);

  // Desktop navigation link styling

  const desktopLinkClass = (isActive) =>
    `relative flex shrink-0 items-center
      gap-2 whitespace-nowrap py-5
      text-sm transition-colors
      after:absolute after:bottom-0
      after:left-0 after:h-[2px]
      after:w-full after:bg-primary
      after:transition-transform
      after:duration-200
      ${
        isActive
          ? "font-semibold text-primary after:scale-x-100"
          : "text-heading after:scale-x-0 hover:text-primary hover:after:scale-x-100"
      }`;

  return (
    <header
      className={`sticky top-0 z-50
        w-full bg-white
        transition-shadow duration-300
        ${scrolled ? "shadow-md" : ""}`}
    >

      {/* Main navigation */}

      <div className="border-b border-border">

        <ShopContainer>

          <div
            className="flex min-h-[84px]
              items-center justify-between
              gap-3 py-4 lg:gap-8"
          >

            {/* Mobile menu toggle */}

            <button
              type="button"
              aria-label={
                mobileMenu
                  ? "Close navigation"
                  : "Open navigation"
              }
              aria-expanded={mobileMenu}
              aria-controls="shop-mobile-menu"
              onClick={() =>
                setMobileMenu((previous) => !previous)
              }
              className="shrink-0 rounded-lg
                p-2 text-primary
                hover:bg-soft-green lg:hidden"
            >
              {mobileMenu ? (
                <X size={25} />
              ) : (
                <Menu size={25} />
              )}
            </button>

            {/* Brand logo */}

            <div className="min-w-0">
              <BrandLogo to="/shop" />
            </div>

            {/* Desktop search bar */}

            <div
              className="hidden flex-1
                justify-center lg:flex"
            >
              <ShopSearchBar
                className="max-w-[560px]"
              />
            </div>

            {/* Shopping icons */}

            <div
              className="flex shrink-0
                items-center gap-2 sm:gap-4"
            >

              <Link
  to="/wishlist"
  aria-label={`Wishlist, ${wishlistCount} saved products`}
  title="My Wishlist"
  className="relative inline-flex
    h-10 w-10 items-center
    justify-center rounded-full
    text-[#1F483A]
    transition hover:bg-[#E8EEE5]"
>
  <Heart
    size={23}
    strokeWidth={1.8}
  />

  {wishlistCount > 0 && (
    <span
      className="absolute -right-1
        -top-1 flex h-5 min-w-5
        items-center justify-center
        rounded-full bg-[#1F483A]
        px-1 text-[10px]
        font-semibold text-white"
    >
      {wishlistCount > 99
        ? "99+"
        : wishlistCount}
    </span>
  )}
</Link>

              <Link
                to="/cart"
                aria-label={
                  cartLoading
                    ? "Shopping cart, loading"
                    : cartError
                      ? "Shopping cart, count unavailable"
                      : `Shopping cart, ${totalItems} items`
                }
                title="Shopping Cart"
                className="relative inline-flex
                  h-10 w-10 items-center
                  justify-center rounded-full
                  text-[#1D392F] transition
                  hover:bg-[#E8EEE5]"
              >
                <ShoppingBag
                  size={23}
                  strokeWidth={1.8}
                />

                {!cartLoading &&
                  !cartError &&
                  totalItems > 0 && (
                    <span
                      className="absolute -right-1 -top-1
                        flex h-5 min-w-5 items-center
                        justify-center rounded-full
                        bg-[#1F483A] px-1
                        text-[10px] font-semibold
                        leading-none text-white
                        ring-2 ring-white"
                    >
                      {totalItems > 99
                        ? "99+"
                        : totalItems}
                    </span>
                  )}
              </Link>

              <NotificationBell role="customer" />

              <div
                className="hidden h-8 w-px
                  bg-border sm:block"
              />

              <div className="hidden sm:block">
                <AccountMenu />
              </div>

            </div>

          </div>

          {/* Mobile search bar */}

          <div className="pb-4 lg:hidden">
            <ShopSearchBar
              onSearch={() => setMobileMenu(false)}
            />
          </div>

        </ShopContainer>

      </div>

      {/* Desktop category navigation */}

      <nav
        aria-label="Shopping navigation"
        className="relative hidden
          border-b border-border lg:block"
        onMouseEnter={cancelClose}
        onMouseLeave={scheduleClose}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(
              event.relatedTarget
            )
          ) {
            closeDropdown();
          }
        }}
      >

        <ShopContainer>

          <div
            className="flex items-center
              justify-center gap-5 xl:gap-8
              2xl:gap-10"
          >

            <NavLink
              to="/shop"
              end
              onMouseEnter={closeDropdown}
              onFocus={closeDropdown}
              className={({ isActive }) =>
                desktopLinkClass(isActive)
              }
            >
              Shop Home
            </NavLink>

            <NavLink
              to="/products"
              end
              onMouseEnter={closeDropdown}
              onFocus={closeDropdown}
              className={({ isActive }) =>
                desktopLinkClass(
                  isActive && !currentCategory
                )
              }
            >
              All Products
            </NavLink>

            {categories.map((category) => {
              const isOpen =
                activeCategory === category.slug;

              const isActive =
                currentCategory === category.slug &&
                location.pathname === "/products";

              return (
                <button
                  key={category.slug}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={
                    isOpen
                      ? "shop-desktop-mega-menu"
                      : undefined
                  }
                  onMouseEnter={() =>
                    openDropdown(category.slug)
                  }
                  onClick={() => {
                    if (isOpen) {
                      closeDropdown();
                    } else {
                      openDropdown(category.slug);
                    }
                  }}
                  className={
                    desktopLinkClass(
                      isOpen || isActive
                    )
                  }
                >
                  {category.name}

                  <ChevronDown
                    size={15}
                    strokeWidth={1.7}
                    className={`transition-transform
                      ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
              );
            })}

            <NavLink
              to="/orders"
              onMouseEnter={closeDropdown}
              onFocus={closeDropdown}
              className={({ isActive }) =>
                desktopLinkClass(isActive)
              }
            >
              My Orders
            </NavLink>

          </div>

        </ShopContainer>

        {/* Automatic hover mega menu */}

        {selectedCategory && (
          <div
            id="shop-desktop-mega-menu"
            onMouseEnter={cancelClose}
          >
            <MegaMenu
              key={selectedCategory.slug}
              category={selectedCategory}
              getShoppingPath={(path) => path}
              onClose={closeDropdown}
            />
          </div>
        )}

      </nav>

      {/* Mobile navigation menu */}

      {mobileMenu && (
        <div className="lg:hidden">

          <ShopMobileMenu
            onClose={() => setMobileMenu(false)}
          />

          {/* Mobile account controls */}

          <div
            className="flex items-center
              justify-between border-t
              border-border bg-white
              px-6 py-4 sm:hidden"
          >
            <span className="text-sm text-muted">
              Your account
            </span>

            <AccountMenu />
          </div>

        </div>
      )}

    </header>
  );
}

const routeBreadcrumbs = {
  "/shop": [],

  "/products": [
    { label: "All Products" },
  ],

  "/cart": [
    { label: "Shopping Cart" },
  ],

  "/wishlist": [
    { label: "My Wishlist" },
  ],

  "/orders": [
    { label: "My Orders" },
  ],

  "/account": [
    { label: "My Account" },
  ],

  "/checkout": [
    {
      label: "Shopping Cart",
      path: "/cart",
    },
    {
      label: "Checkout",
    },
  ],
};
function ShopBreadcrumb() {
  const { pathname } = useLocation();

  const currentPath =
    pathname.replace(/\/+$/, "") || "/";

  let breadcrumbs =
    routeBreadcrumbs[currentPath] || [];

  // Dynamic product details route
  if (currentPath.startsWith("/products/")) {
    breadcrumbs = [
      {
        label: "All Products",
        path: "/products",
      },
      {
        label: "Product Details",
      },
    ];
  }

  if (currentPath.startsWith("/orders/")) {
    breadcrumbs = [
      {
        label: "My Orders",
        path: "/orders",
      },
      {
        label: "Order Details",
      },
    ];
  }

  const isShopHome = currentPath === "/shop";

  return (
    <nav
      aria-label="Breadcrumb"
      className="py-5"
    >
      <ol
        className="flex flex-wrap items-center
          gap-2 text-xs sm:text-sm"
      >
        {/* Shop home */}

        <li>
          {isShopHome ? (
            <span
              aria-current="page"
              className="flex items-center gap-2
                font-medium text-primary"
            >
              <House size={16} />
              Shop
            </span>
          ) : (
            <Link
              to="/shop"
              className="flex items-center gap-2
                text-muted transition-colors
                hover:text-primary"
            >
              <House size={16} />
              Shop
            </Link>
          )}
        </li>

        {/* Other breadcrumb items */}

        {breadcrumbs.map((item, index) => {
          const isLast =
            index === breadcrumbs.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-2"
            >
              <ChevronRight
                size={14}
                aria-hidden="true"
                className="text-muted"
              />

              {isLast || !item.path ? (
                <span
                  aria-current={
                    isLast ? "page" : undefined
                  }
                  className="font-medium text-primary"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className="text-muted
                    transition-colors
                    hover:text-primary"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const benefits = [
  {
    icon: Truck,
    title: "Islandwide Delivery",
    description: "Delivery across Sri Lanka",
  },
  {
    icon: ShieldCheck,
    title: "Quality Craftsmanship",
    description: "Thoughtfully designed furniture",
  },
  {
    icon: Headset,
    title: "Customer Support",
    description: "Here to help you",
  },
];

const footerGroups = [
  {
    title: "Explore",
    links: [
      {
        label: "All Products",
        path: "/products",
      },
      {
        label: "Living Room",
        path: "/products?category=living-room",
      },
      {
        label: "Bedroom",
        path: "/products?category=bedroom",
      },
      {
        label: "Dining Room",
        path: "/products?category=dining-room",
      },
      {
        label: "Office",
        path: "/products?category=office",
      },
    ],
  },
  {
    title: "My Account",
    links: [
      {
        label: "My Shop",
        path: "/shop",
      },
      {
        label: "My Account",
        path: "/account",
      },
      {
        label: "My Orders",
        path: "/orders",
      },
      {
        label: "My Wishlist",
        path: "/wishlist",
      },
      {
        label: "Shopping Cart",
        path: "/cart",
      },
    ],
  },
  {
    title: "Velora",
    links: [
      {
        label: "Our Story",
        path: "/#brand-story",
      },
      {
        label: "Public Website",
        path: "/",
      },
    ],
  },
];
function ShopFooter() {
  return (
    <footer>

      {/* Shopping benefits */}

      <section
        className="border-y border-border
          bg-soft-green"
      >
        <ShopContainer>

          <div
            className="grid grid-cols-1
              divide-y divide-primary/10
              sm:grid-cols-3 sm:divide-x
              sm:divide-y-0"
          >
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="flex items-center
                    justify-center gap-4
                    px-4 py-7 sm:flex-col
                    sm:text-center lg:flex-row
                    lg:text-left"
                >
                  <Icon
                    size={30}
                    strokeWidth={1.5}
                    className="shrink-0 text-primary"
                  />

                  <div>
                    <h3
                      className="text-sm font-semibold
                        text-heading"
                    >
                      {benefit.title}
                    </h3>

                    <p
                      className="mt-1 text-xs
                        text-muted"
                    >
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </ShopContainer>
      </section>

      {/* Main footer */}

      <section className="bg-primary text-white">

        <ShopContainer className="py-12 lg:py-16">

          <div
            className="grid grid-cols-2
              gap-x-6 gap-y-10
              md:grid-cols-4 lg:grid-cols-5"
          >

            {/* Brand information */}

            <div
              className="col-span-2
                md:col-span-4 lg:col-span-2"
            >
              <BrandLogo
                variant="light"
                to="/shop"
              />

              <p
                className="mt-6 max-w-sm
                  text-sm leading-relaxed
                  text-white/70"
              >
                Thoughtfully designed furniture
                for beautiful, meaningful spaces.
                Discover timeless pieces that make
                your house feel like home.
              </p>
            </div>

            {/* Footer navigation */}

            {footerGroups.map((group) => (
              <div key={group.title}>

                <h3
                  className="mb-5 text-sm
                    font-semibold text-white"
                >
                  {group.title}
                </h3>

                <ul className="space-y-3">

                  {group.links.map((link) => (
                    <li key={link.label}>

                      {link.path.includes("#") ? (
                        <a
                          href={link.path}
                          className="text-sm
                            text-white/70
                            transition-colors
                            hover:text-white"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.path}
                          className="text-sm
                            text-white/70
                            transition-colors
                            hover:text-white"
                        >
                          {link.label}
                        </Link>
                      )}

                    </li>
                  ))}

                </ul>
              </div>
            ))}

          </div>

          {/* Copyright */}

          <div
            className="mt-12 flex flex-col
              gap-3 border-t border-white/15
              pt-6 text-xs text-white/60
              sm:flex-row sm:items-center
              sm:justify-between"
          >
            <p>
              © {new Date().getFullYear()} Velora
              All rights reserved.
            </p>

            <p>Furniture for meaningful spaces.</p>
          </div>

        </ShopContainer>

      </section>

    </footer>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 400);
    };

    handleScroll();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-6 right-5 z-40
        flex h-12 w-12 items-center
        justify-center rounded-full
        bg-primary text-white shadow-lg
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-xl
        motion-reduce:transition-none
        sm:bottom-8 sm:right-8
        ${
          visible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-5 opacity-0"
        }`}
    >
      <ArrowUp size={21} strokeWidth={1.8} />
    </button>
  );
}

export default function CustomerLayout() {
  useScrollToTop();

  return (
    <div
      className="flex min-h-dvh flex-col
        bg-background"
    >

      {/* Customer navigation */}

      <ShopNavbar />

      {/* Main shopping content */}

      <main
        id="shop-content"
        className="min-w-0 flex-1"
      >

        {/* Breadcrumb navigation */}

        <div className="border-b border-border">
          <ShopContainer>
            <ShopBreadcrumb />
          </ShopContainer>
        </div>

        {/* Current customer page */}

        <ShopContainer className="py-8 md:py-12">
          <Outlet />
        </ShopContainer>

      </main>

      {/* Customer footer */}

      <ShopFooter />

      {/* Floating back-to-top button */}

      <BackToTop />

    </div>
  );
}
