
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";


import {
  UserRound,
  ChevronDown,
  Package,
  Heart,
  LogOut,
  LayoutDashboard,
  Bell,
} from "lucide-react";

import toast from "react-hot-toast";
import useAuth from "../../features/auth/hooks/useAuth";

export default function AccountMenu() {
  const { user, logout, loading } = useAuth();

  const navigate = useNavigate();
  const menuRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [confirmingLogout, setConfirmingLogout] =
    useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  const performLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await logout(() => {
        setOpen(false);
        navigate("/", {
          replace: true,
          flushSync: true,
        });
      });

      toast.success("Signed out successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  const handleLogout = () => {
    if (loggingOut || confirmingLogout) return;

    setConfirmingLogout(true);

    toast.custom(
      (toastItem) => (
        <div
          role="status"
          className="w-full max-w-sm rounded-xl
            border border-border bg-white p-4
            text-heading shadow-lg"
        >
          <p className="text-sm font-medium">
            Are you sure you want to sign out?
          </p>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                toast.dismiss(toastItem.id);
                setConfirmingLogout(false);
              }}
              className="rounded-md border
                border-border px-3 py-2 text-sm
                hover:bg-soft-green"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => {
                toast.dismiss(toastItem.id);
                setConfirmingLogout(false);
                void performLogout();
              }}
              className="rounded-md bg-red-600
                px-3 py-2 text-sm text-white
                hover:bg-red-700"
            >
              Sign out
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        position: "top-right",
      }
    );
  };
  // Guest user
  if (!user) {
    return (
      <Link to="/login" aria-label="My account">
        <UserRound size={23} strokeWidth={1.7} />
      </Link>
    );
  }

  // Generate avatar initials
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <div ref={menuRef} className="relative">

      {/* Avatar button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Account menu"
        aria-expanded={open}
        className="flex items-center gap-1.5"
      >

        <div className="flex h-9 w-9 items-center
          justify-center rounded-full bg-soft-green
          text-xs font-semibold text-primary">

          {initials}

        </div>

        <ChevronDown
          size={14}
          className={`hidden transition-transform sm:block
            ${open ? "rotate-180" : ""}`}
        />

      </button>

      {/* Account dropdown */}
      {open && (
        <div className="absolute right-0 top-12 z-50
          w-60 overflow-hidden rounded-xl border
          border-border bg-white shadow-lg">

          {/* User information */}
          <div className="border-b border-border p-4">

            <p className="truncate text-sm
              font-semibold text-heading">
              {user.fullName}
            </p>

            <p className="mt-1 truncate
              text-xs text-muted">
              {user.email}
            </p>

          </div>

          <div className="space-y-1 p-2">

            {user.role === "admin" && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3
                  rounded-md px-3 py-3 text-sm
                  hover:bg-soft-green"
              >
                <LayoutDashboard size={17} />
                Admin dashboard
              </Link>
            )}

            <Link
              to="/account"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3
                rounded-md px-3 py-3 text-sm
                hover:bg-soft-green"
            >
              <UserRound size={17} />
              My account
            </Link>

            <Link
              to="/orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3
                rounded-md px-3 py-3 text-sm
                hover:bg-soft-green"
            >
              <Package size={17} />
              My orders
            </Link>

            <Link
              to="/wishlist"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3
                rounded-md px-3 py-3 text-sm
                hover:bg-soft-green"
            >
              <Heart size={17} />
              My wishlist
            </Link>

            <Link
  to="/notifications"
  onClick={() => setOpen(false)}
  className="
    flex items-center gap-3
    rounded-lg px-3 py-2.5
    text-sm text-[#52675C]
    transition-colors
    hover:bg-[#E8EEE5]
    hover:text-[#1F483A]
  "
>
  <Bell size={18} />

  Notifications
</Link>

          </div>

          <div className="border-t border-border p-2">

            <button
              type="button"
              disabled={loggingOut || confirmingLogout}
              onClick={handleLogout}
              className="flex w-full items-center gap-3
                rounded-md px-3 py-3 text-left
                text-sm text-red-600 hover:bg-red-50
                disabled:opacity-50"
            >
              <LogOut size={17} />

              {loggingOut
                ? "Signing out..."
                : "Sign out"}
            </button>

          </div>

        </div>
      )}

    </div>
  );
}
