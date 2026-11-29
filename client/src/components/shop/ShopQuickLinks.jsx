
import { Link } from "react-router-dom";

import {
  ShoppingBag,
  Heart,
  Package,
  UserRound,
  ArrowUpRight,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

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

export default function ShopQuickLinks() {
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
