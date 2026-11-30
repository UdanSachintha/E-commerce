
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";

import useAuth from "../../hooks/useAuth";

export default function AdminSidebarProfile({
  collapsed = false,
}) {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] =
    useState(false);

  const initials =
    user?.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "AD";

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();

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
    <div className="shrink-0
      border-t border-white/10 p-3">

      {/* Administrator information */}

      <div
        className={`flex items-center
          gap-3 rounded-xl py-3
          ${
            collapsed
              ? "justify-center"
              : "px-2"
          }`}
      >
        <div className="flex h-10 w-10
          shrink-0 items-center
          justify-center overflow-hidden
          rounded-full bg-white/15
          text-sm font-semibold text-white">

          {user?.avatar ? (
            <img
              src={user.avatar}
              alt=""
              className="h-full w-full
                object-cover"
            />
          ) : (
            initials
          )}

        </div>

        {!collapsed && (
          <div className="min-w-0 flex-1">

            <p className="truncate text-sm
              font-medium text-white">

              {user?.fullName ||
                "Administrator"}

            </p>

            <p className="mt-1 truncate
              text-xs text-[#AEC5B7]">

              {user?.email ||
                "Admin account"}

            </p>

          </div>
        )}

      </div>

      {/* Logout button */}

      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        title="Sign out"
        aria-label="Sign out"
        className={`mt-2 flex w-full
          items-center gap-3 rounded-lg
          px-3 py-3 text-sm
          text-[#C4D6CB]
          transition-colors
          hover:bg-red-500/10
          hover:text-red-300
          disabled:opacity-50
          ${
            collapsed
              ? "justify-center"
              : ""
          }`}
      >

        {loggingOut ? (
          <LoaderCircle
            size={19}
            className="animate-spin"
          />
        ) : (
          <LogOut size={19} />
        )}

        {!collapsed && (
          <span>
            {loggingOut
              ? "Signing out..."
              : "Sign Out"}
          </span>
        )}

      </button>

    </div>
  );
}
