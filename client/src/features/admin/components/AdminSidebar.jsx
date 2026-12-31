import { NavLink, useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { LogOut, LoaderCircle, X, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../../auth/hooks/useAuth";
import useNotifications from "../../notifications/hooks/useNotifications";
import { adminNavigation } from "../data/adminNavigation";

function AdminSidebarItem({
  item,
  collapsed = false,
  onNavigate,
  unreadCount = 0,
  notificationsEnabled = false,
}) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.end}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      aria-label={item.label}
      className={({ isActive }) =>
        `group relative flex min-h-11
        items-center gap-3 rounded-lg
        px-3 py-2.5 text-sm font-medium
        transition-colors duration-200
        ${
          collapsed
            ? "justify-center"
            : "justify-start"
        }
        ${
          isActive
            ? "bg-white/15 text-white"
            : "text-[#C4D6CB] hover:bg-white/10 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute left-0
                h-6 w-[3px] rounded-r-full
                bg-[#A8C8B3]"
            />
          )}

          <Icon
            size={20}
            strokeWidth={1.8}
            className="shrink-0"
            aria-hidden="true"
          />

          {!collapsed && (
            <span className="min-w-0 flex-1 truncate">
              {item.label}
            </span>
          )}

          {item.path === "/admin/notifications" &&
            notificationsEnabled &&
            unreadCount > 0 && (
              <span
                aria-label={`${unreadCount} unread notifications`}
                className={`
                  inline-flex h-5 min-w-5 shrink-0
                  items-center justify-center
                  rounded-full bg-red-600
                  px-1.5 text-[10px]
                  font-semibold text-white
                  ${
                    collapsed
                      ? "absolute right-1 top-1"
                      : "ml-auto"
                  }
                `}
              >
                {unreadCount > 99
                  ? "99+"
                  : unreadCount}
              </span>
            )}
        </>
      )}
    </NavLink>
  );
}

function AdminSidebarProfile({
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

export default function AdminSidebar({
  collapsed = false,
  mobile = false,
  onClose,
  onToggle,
}) {
  const isCollapsed = !mobile && collapsed;

  const {
    unreadCount,
    enabled: notificationsEnabled,
  } = useNotifications();

  return (
    <aside
      aria-label="Admin sidebar"
      className={`flex h-full min-h-0
        shrink-0 flex-col
        bg-[#193B30] text-white
        transition-[width] duration-300
        ${
          mobile
            ? "w-full"
            : isCollapsed
              ? "w-20"
              : "w-[270px]"
        }`}
    >

      {/* Sidebar branding */}

      <div
        className={`flex min-h-[88px]
          shrink-0 items-center
          border-b border-white/10
          ${
            isCollapsed
              ? "justify-center px-2"
              : "justify-between px-5"
          }`}
      >

        <Link
          to="/admin"
          onClick={onClose}
          aria-label="VELORA admin dashboard"
          className="min-w-0"
        >

          {isCollapsed ? (

            <div className="flex h-11 w-11
              items-center justify-center
              rounded-xl border
              border-white/20 font-serif
              text-2xl text-white">
              V
            </div>

          ) : (

            <div>

              <p className="font-serif
                text-2xl font-semibold
                tracking-[0.18em]">

                VELORA

              </p>

              <p className="mt-1 text-[9px]
                uppercase tracking-[0.2em]
                text-[#AEC5B7]">

                Admin Management

              </p>

            </div>

          )}

        </Link>

        {mobile ? (

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-2
              text-white/70
              hover:bg-white/10
              hover:text-white"
          >
            <X size={21} />
          </button>

        ) : !isCollapsed && (

          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            className="rounded-lg p-2
              text-white/70
              hover:bg-white/10
              hover:text-white"
          >
            <PanelLeftClose size={19} />
          </button>

        )}

      </div>

      {/* Expand button */}

      {isCollapsed && (
        <div className="flex
          justify-center px-3 pt-4">

          <button
            type="button"
            onClick={onToggle}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="rounded-lg p-3
              text-[#C4D6CB]
              hover:bg-white/10
              hover:text-white"
          >
            <PanelLeftOpen size={20} />
          </button>

        </div>
      )}

      {/* Navigation groups */}

      <nav
        aria-label="Admin navigation"
        className="admin-sidebar-scroll
          min-h-0 flex-1
          overflow-y-auto
          overflow-x-hidden
          px-3 py-5"
      >

        {adminNavigation.map(
          (group, index) => (

            <div
              key={group.title}
              className={
                index > 0 ? "mt-6" : ""
              }
            >

              {!isCollapsed ? (

                <p className="mb-2 px-3
                  text-[10px] font-semibold
                  uppercase tracking-[0.16em]
                  text-[#9CB5A6]">

                  {group.title}

                </p>

              ) : index > 0 ? (

                <div className="mx-3 mb-3
                  border-t border-white/10"
                />

              ) : null}

              <div className="space-y-1">

                {group.items.map((item) => (

                  <AdminSidebarItem
                    key={item.path}
                    item={item}
                    collapsed={isCollapsed}
                    onNavigate={onClose}
                    unreadCount={unreadCount}
                    notificationsEnabled={
                      notificationsEnabled
                    }
                  />

                ))}

              </div>

            </div>

          )
        )}

      </nav>

      {/* Sidebar footer */}

      <AdminSidebarProfile
        collapsed={isCollapsed}
      />

    </aside>
  );
}
