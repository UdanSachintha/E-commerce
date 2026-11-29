
import { Link } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  Package,
  Heart,
  MapPin,
  ShieldCheck,
  LogOut,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import AccountAvatar from "./AccountAvatar";

const menuItems = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    path: "/account",
  },
  {
    id: "profile",
    label: "Personal Details",
    icon: UserRound,
    path: "/account?tab=profile",
  },
  {
    id: "orders",
    label: "My Orders",
    icon: Package,
    path: "/orders",
  },
  {
    id: "wishlist",
    label: "My Wishlist",
    icon: Heart,
    path: "/wishlist",
  },
  {
    id: "addresses",
    label: "Addresses",
    icon: MapPin,
    path: "/account?tab=addresses",
  },
  {
    id: "security",
    label: "Security",
    icon: ShieldCheck,
    path: "/account?tab=security",
  },
];

export default function AccountSidebar({
  user,
  activeTab,
  onLogout,
  loggingOut,
}) {
  return (
    <aside className="overflow-hidden
      rounded-2xl border border-border
      bg-white lg:sticky lg:top-6">

      {/* Customer information */}

      <div className="flex flex-col
        items-center border-b border-border
        px-5 py-8 text-center">

        <AccountAvatar user={user} />

        <h2 className="mt-4 break-words
          text-base font-semibold text-heading">
          {user.fullName}
        </h2>

        <p className="mt-1 max-w-full
          break-all text-xs text-muted">
          {user.email}
        </p>

        <span className="mt-4 rounded-full
          bg-soft-green px-4 py-1.5
          text-[10px] font-medium uppercase
          tracking-wider text-primary">

          VELORA Customer

        </span>

      </div>

      {/* Navigation menu */}

      <nav
        aria-label="Account navigation"
        className="grid grid-cols-2
          gap-1 p-3 lg:grid-cols-1"
      >

        {menuItems.map((item) => {

          const Icon = item.icon;

          const isActive =
            activeTab === item.id;

          return (

            <Link
              key={item.id}
              to={item.path}
              aria-current={
                isActive ? "page" : undefined
              }
              className={`group flex min-w-0
                items-center gap-3 rounded-lg
                px-3 py-3.5 text-sm
                transition-colors
                ${
                  isActive
                    ? "bg-soft-green font-semibold text-primary"
                    : "text-muted hover:bg-background hover:text-primary"
                }`}
            >

              <Icon
                size={19}
                strokeWidth={1.7}
                className="shrink-0"
              />

              <span className="flex-1">
                {item.label}
              </span>

              <ChevronRight
                size={15}
                className="hidden opacity-50
                  lg:block"
              />

            </Link>

          );
        })}

      </nav>

      {/* Sign out */}

      <div className="border-t
        border-border p-3">

        <button
          type="button"
          disabled={loggingOut}
          onClick={onLogout}
          className="flex w-full items-center
            gap-3 rounded-lg px-3 py-3.5
            text-sm font-medium text-red-600
            transition-colors hover:bg-red-50
            disabled:cursor-not-allowed
            disabled:opacity-50"
        >

          {loggingOut ? (

            <LoaderCircle
              size={19}
              className="animate-spin"
            />

          ) : (

            <LogOut size={19} />

          )}

          {loggingOut
            ? "Signing out..."
            : "Sign Out"}

        </button>

      </div>

    </aside>
  );
}
