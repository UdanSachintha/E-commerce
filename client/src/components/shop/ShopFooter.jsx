
import { Link } from "react-router-dom";

import {
  Truck,
  ShieldCheck,
  Headset,
} from "lucide-react";

import BrandLogo from "../common/BrandLogo";
import ShopContainer from "./ShopContainer";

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
    title: "Nuvora",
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

export default function ShopFooter() {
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
              © {new Date().getFullYear()} Nuvora.
              All rights reserved.
            </p>

            <p>Furniture for meaningful spaces.</p>
          </div>

        </ShopContainer>

      </section>

    </footer>
  );
}
