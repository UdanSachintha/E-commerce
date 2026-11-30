
import { useRef, useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ChevronDown,
  UserRound,
  Settings,
  ExternalLink,
  LogOut,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth";

import useClickOutside from
  "../../hooks/useClickOutside";

const profileLinks = [
  {
    label: "My Profile",
    path: "/admin/settings?tab=profile",
    icon: UserRound,
  },
  {
    label: "Account Settings",
    path: "/admin/settings",
    icon: Settings,
  },
  {
    label: "View Storefront",
    path: "/",
    icon: ExternalLink,
  },
];

function AdminAvatar({
  user,
  className = "",
}) {
  const [failed, setFailed] = useState(false);

  const initials =
    user?.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "AD";

  return (
    <div className={`flex shrink-0
      items-center justify-center
      overflow-hidden rounded-full
      bg-soft-green font-semibold
      text-primary ${className}`}>

      {user?.avatar && !failed ? (

        <img
          src={user.avatar}
          alt=""
          onError={() => setFailed(true)}
          className="h-full w-full
            object-cover"
        />

      ) : (
        initials
      )}

    </div>
  );
}

export default function AdminProfileMenu({
  open,
  onOpen,
  onClose,
}) {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  const [loggingOut, setLoggingOut] =
    useState(false);

  useClickOutside(
    containerRef,
    (event) => {
      onClose();

      if (event.key === "Escape") {
        triggerRef.current?.focus();
      }
    },
    open
  );

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();

      onClose();

      navigate("/", {
        replace: true,
      });

      toast.success(
        "Signed out successfully."
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative"
    >

      {/* Profile trigger */}

      <button
        ref={triggerRef}
        type="button"
        onClick={open ? onClose : onOpen}
        aria-label="Administrator account"
        aria-expanded={open}
        className={`flex items-center
          gap-3 rounded-xl p-1.5
          transition-colors
          ${
            open
              ? "bg-[#F0F4EF]"
              : "hover:bg-[#F0F4EF]"
          }`}
      >

        <AdminAvatar
          key={user?.avatar}
          user={user}
          className="h-9 w-9 text-sm
            sm:h-10 sm:w-10"
        />

        <div className="hidden max-w-[160px]
          text-left xl:block">

          <p className="truncate text-sm
            font-semibold text-heading">

            {user?.fullName ||
              "Administrator"}

          </p>

          <p className="mt-0.5
            text-xs text-muted">

            Store Admin

          </p>

        </div>

        <ChevronDown
          size={16}
          className={`hidden text-muted
            transition-transform
            sm:block
            ${open ? "rotate-180" : ""}`}
        />

      </button>

      {/* Profile dropdown */}

      {open && (
        <div className="admin-popover-enter
          absolute right-0 top-full
          z-50 mt-3
          w-[300px] max-w-[calc(100vw-24px)]
          overflow-hidden rounded-xl
          border border-[#E2E7E2]
          bg-white shadow-xl">

          {/* Account information */}

          <div className="flex items-center
            gap-3 border-b border-[#E2E7E2]
            px-4 py-5">

            <AdminAvatar
              key={user?.avatar}
              user={user}
              className="h-12 w-12 text-base"
            />

            <div className="min-w-0 flex-1">

              <p className="truncate
                font-semibold text-heading">

                {user?.fullName ||
                  "Administrator"}

              </p>

              <p className="mt-1 truncate
                text-xs text-muted">

                {user?.email}

              </p>

              <div className="mt-2 flex
                items-center gap-1.5
                text-[11px] font-medium
                text-primary">

                <ShieldCheck size={14} />

                Administrator

              </div>

            </div>

          </div>

          {/* Profile links */}

          <div className="space-y-1 p-2">

            {profileLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={onClose}
                  className="flex items-center
                    gap-3 rounded-lg
                    px-3 py-3 text-sm
                    text-heading
                    transition-colors
                    hover:bg-soft-green"
                >

                  <Icon
                    size={18}
                    className="text-primary"
                  />

                  {item.label}

                </Link>
              );
            })}

          </div>

          {/* Logout */}

          <div className="border-t
            border-[#E2E7E2] p-2">

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full
                items-center gap-3
                rounded-lg px-3 py-3
                text-sm font-medium
                text-red-600
                transition-colors
                hover:bg-red-50
                disabled:opacity-50"
            >

              {loggingOut ? (

                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

              ) : (

                <LogOut size={18} />

              )}

              {loggingOut
                ? "Signing out..."
                : "Sign Out"}

            </button>

          </div>

        </div>
      )}

    </div>
  );
}
