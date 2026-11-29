
import { Link } from "react-router-dom";

import {
  ArrowRight,
  Package,
  Heart,
  MapPin,
  ShieldCheck,
  UserRound,
  Mail,
  ShoppingBag,
} from "lucide-react";

const quickLinks = [
  {
    icon: Package,
    title: "My Orders",
    description: "View and track your purchases",
    path: "/orders",
  },
  {
    icon: Heart,
    title: "My Wishlist",
    description: "Explore your favourite pieces",
    path: "/wishlist",
  },
  {
    icon: MapPin,
    title: "My Addresses",
    description: "Manage delivery addresses",
    path: "/account?tab=addresses",
  },
  {
    icon: ShieldCheck,
    title: "Account Security",
    description: "Manage your account access",
    path: "/account?tab=security",
  },
];

export default function AccountOverview({
  user,
}) {
  const firstName =
    user.fullName?.trim().split(/\s+/)[0] ||
    "Customer";

  return (
    <div className="space-y-7">

      {/* Welcome banner */}

      <section className="relative
        min-h-[250px] overflow-hidden
        rounded-2xl bg-primary">

        <img
          src="/images/account/account-banner.jpg"
          alt=""
          className="absolute inset-0
            h-full w-full object-cover"
        />

        <div className="absolute inset-0
          bg-gradient-to-r from-primary
          via-primary/90 to-primary/30"
        />

        <div className="relative z-10
          flex min-h-[250px] max-w-xl
          flex-col justify-center
          p-7 text-white sm:p-10">

          <p className="mb-4 text-[10px]
            uppercase tracking-[0.25em]
            text-white/70">

            Welcome to your space

          </p>

          <h2 className="font-serif text-3xl
            leading-tight sm:text-4xl">

            Welcome back, {firstName}.

          </h2>

          <p className="mt-4 max-w-sm
            text-sm leading-7 text-white/80">

            Make yourself at home.
            Your next favourite piece
            is waiting to be discovered.

          </p>

          <Link
            to="/products"
            className="mt-6 inline-flex
              w-fit items-center gap-2
              rounded-lg bg-white
              px-5 py-3 text-sm font-medium
              text-primary transition-colors
              hover:bg-soft-green"
          >

            Continue Shopping

            <ArrowRight size={17} />

          </Link>

        </div>

      </section>

      {/* Quick navigation cards */}

      <section className="grid
        gap-4 sm:grid-cols-2">

        {quickLinks.map((item) => {

          const Icon = item.icon;

          return (

            <Link
              key={item.title}
              to={item.path}
              className="group rounded-2xl
                border border-border
                bg-white p-5
                transition-all duration-300
                hover:-translate-y-1
                hover:border-primary/40
                hover:shadow-md"
            >

              <div className="flex
                items-start justify-between">

                <div className="flex h-12
                  w-12 items-center
                  justify-center rounded-xl
                  bg-soft-green text-primary">

                  <Icon
                    size={23}
                    strokeWidth={1.6}
                  />

                </div>

                <ArrowRight
                  size={19}
                  className="text-muted
                    transition-transform
                    group-hover:translate-x-1
                    group-hover:text-primary"
                />

              </div>

              <h3 className="mt-5
                font-semibold text-heading">

                {item.title}

              </h3>

              <p className="mt-2 text-xs
                leading-6 text-muted">

                {item.description}

              </p>

            </Link>

          );
        })}

      </section>

      {/* Personal information */}

      <section className="rounded-2xl
        border border-border bg-white
        p-6 sm:p-8">

        <div className="flex flex-wrap
          items-center justify-between
          gap-3">

          <h2 className="font-serif
            text-2xl text-heading">

            Personal Information

          </h2>

          <Link
            to="/account?tab=profile"
            className="inline-flex items-center
              gap-2 text-sm font-medium
              text-primary hover:underline"
          >

            View Profile

            <ArrowRight size={16} />

          </Link>

        </div>

        <div className="mt-6 grid
          gap-4 sm:grid-cols-2">

          <div className="flex min-w-0
            items-center gap-4 rounded-xl
            bg-background p-4">

            <UserRound
              size={23}
              className="shrink-0 text-primary"
            />

            <div className="min-w-0">

              <p className="text-xs text-muted">
                Full Name
              </p>

              <p className="mt-1 break-words
                text-sm font-medium text-heading">

                {user.fullName}

              </p>

            </div>

          </div>

          <div className="flex min-w-0
            items-center gap-4 rounded-xl
            bg-background p-4">

            <Mail
              size={23}
              className="shrink-0 text-primary"
            />

            <div className="min-w-0">

              <p className="text-xs text-muted">
                Email Address
              </p>

              <p className="mt-1 break-all
                text-sm font-medium text-heading">

                {user.email}

              </p>

            </div>

          </div>

        </div>

      </section>

      {/* Recent orders preview */}

      <section className="rounded-2xl
        border border-border bg-white
        p-6 sm:p-8">

        <div className="flex flex-wrap
          items-center justify-between
          gap-3">

          <h2 className="font-serif
            text-2xl text-heading">

            Recent Orders

          </h2>

          <Link
            to="/orders"
            className="text-sm font-medium
              text-primary hover:underline"
          >

            View All Orders

          </Link>

        </div>

        <div className="flex flex-col
          items-center py-10 text-center">

          <div className="flex h-16 w-16
            items-center justify-center
            rounded-full bg-soft-green">

            <ShoppingBag
              size={28}
              strokeWidth={1.5}
              className="text-primary"
            />

          </div>

          <h3 className="mt-5 font-medium
            text-heading">

            Your shopping journey

          </h3>

          <p className="mt-2 max-w-sm
            text-sm leading-6 text-muted">

            Your recent purchases will
            appear here when order
            management is available.

          </p>

          <Link
            to="/products"
            className="mt-5 rounded-lg
              border border-primary
              px-5 py-3 text-sm
              font-medium text-primary
              hover:bg-soft-green"
          >

            Explore Collection

          </Link>

        </div>

      </section>

    </div>
  );
}
