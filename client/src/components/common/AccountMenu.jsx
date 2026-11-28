
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  UserRound,
  ChevronDown,
  Package,
  Heart,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";

export default function AccountMenu() {
  const { user, logout, loading } = useAuth();

  const navigate = useNavigate();
  const menuRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();

      setOpen(false);

      toast.success("Signed out successfully.");

      navigate("/login", { replace: true });

    } catch {
      toast.error(
        "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="h-9 w-9 animate-pulse
        rounded-full bg-soft-green" />
    );
  }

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

          </div>

          <div className="border-t border-border p-2">

            <button
              type="button"
              disabled={loggingOut}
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
