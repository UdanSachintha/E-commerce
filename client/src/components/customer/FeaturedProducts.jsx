
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import SectionHeading from "../common/SectionHeading";
import ProductPreviewCard from "./ProductPreviewCard";

import {
  featuredProducts,
} from "../../data/featuredProducts";

import useAuth from "../../hooks/useAuth";

export default function FeaturedProducts() {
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
