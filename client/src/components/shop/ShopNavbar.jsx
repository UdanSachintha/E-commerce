
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  NavLink,
  useLocation,
} from "react-router-dom";

import {
  Heart,
  ShoppingBag,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";

import BrandLogo from "../common/BrandLogo";
import AccountMenu from "../common/AccountMenu";
import MegaMenu from "../common/MegaMenu";

import ShopContainer from "./ShopContainer";
import ShopSearchBar from "./ShopSearchBar";
import ShopNavIcon from "./ShopNavIcon";

import { categories } from "../../data/categories";

export default function ShopNavbar() {
  const location = useLocation();

  const [activeCategory, setActiveCategory] =
    useState(null);

  const [mobileMenu, setMobileMenu] =
    useState(false);

  const [scrolled, setScrolled] =
    useState(false);

  const closeTimer = useRef(null);

  // Temporary counts until Cart and Wishlist
  // functionalities are implemented.

  const cartCount = 0;
  const wishlistCount = 0;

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

              <div className="hidden sm:block">
                <ShopNavIcon
                  icon={Heart}
                  label="Wishlist"
                  to="/wishlist"
                  count={wishlistCount}
                />
              </div>

              <ShopNavIcon
                icon={ShoppingBag}
                label="Cart"
                to="/cart"
                count={cartCount}
              />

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
