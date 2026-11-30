
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import useAuth from "../../../hooks/useAuth";

export default function DashboardWelcome() {
  const { user } = useAuth();

  const firstName =
    user?.fullName
      ?.trim()
      .split(/\s+/)[0] || "Administrator";

  return (
    <section className="relative
      overflow-hidden rounded-2xl
      bg-[#17382E] px-6 py-8
      text-white sm:px-8 lg:px-10">

      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="pointer-events-none
          absolute -right-20 -top-32
          h-80 w-80 rounded-full
          bg-white/[0.05]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none
          absolute -bottom-40 right-24
          h-72 w-72 rounded-full
          bg-white/[0.05]"
      />

      <div className="relative z-10
        flex flex-col gap-6
        xl:flex-row xl:items-center
        xl:justify-between">

        <div className="max-w-2xl">

          <div className="mb-4 flex
            items-center gap-2
            text-xs font-medium
            uppercase tracking-[0.2em]
            text-[#B6CFC0]">

            <Sparkles size={16} />

            VELORA Management

          </div>

          <h2 className="font-serif
            text-3xl leading-tight
            sm:text-4xl">

            Manage your store.
            Grow your business.

          </h2>

          <p className="mt-4 max-w-xl
            text-sm leading-7
            text-[#C4D6CB] sm:text-base">

            Welcome back, {firstName}.
            Monitor your business performance,
            manage your products and create
            exceptional customer experiences.

          </p>

        </div>

        <Link
          to="/admin/products"
          className="inline-flex w-fit
            shrink-0 items-center
            justify-center gap-2
            rounded-lg bg-white
            px-5 py-3.5 text-sm
            font-semibold text-primary
            transition-colors
            hover:bg-[#E8EEE5]"
        >

          Manage Products

          <ArrowUpRight size={18} />

        </Link>

      </div>

    </section>
  );
}
