
import { Link, useLocation } from "react-router-dom";
import { House, ChevronRight } from "lucide-react";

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

export default function ShopBreadcrumb() {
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
