
import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

import {
  Mail,
  ArrowUp,
} from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
} from "react-icons/fa6";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import useAuth from "../../hooks/useAuth";

import {
  exploreLinks,
  companyLinks,
  supportLinks,
} from "../../data/footerLinks";

export default function Footer() {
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
