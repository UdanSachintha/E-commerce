import { ChevronRight, House, Search, SearchX, X, ArrowUpRight, Bell, BellOff, ShoppingBag, TriangleAlert, UserRoundPlus, Star, CheckCheck, ChevronDown, UserRound, Settings, ExternalLink, LogOut, ShieldCheck, LoaderCircle, Menu, PanelLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { adminNavigation, adminSearchKeywords } from "../../data/adminNavigation";
import { useEffect, useRef, useState, useCallback } from "react";
import useClickOutside from "../../hooks/useClickOutside";
import { adminNotifications } from "../../data/adminNotifications";
import toast from "react-hot-toast";
import useAuth from "../../hooks/useAuth";

const navigationItems =
  adminNavigation.flatMap(
    (group) => group.items
  );
function AdminBreadcrumb() {
  const { pathname } = useLocation();

  const currentPath =
    pathname.replace(/\/+$/, "") || "/";

  const currentItem = navigationItems
    .filter(
      (item) =>
        currentPath === item.path ||
        currentPath.startsWith(
          `${item.path}/`
        )
    )
    .sort(
      (first, second) =>
        second.path.length - first.path.length
    )[0];

  const isDashboard =
    currentPath === "/admin";

  return (
    <nav
      aria-label="Breadcrumb"
      className="min-w-0"
    >
      <ol className="flex items-center
        gap-2 text-sm">
        <li>
          {isDashboard ? (
            <span
              aria-current="page"
              className="flex items-center
                gap-2 font-semibold
                text-heading"
            >
              <House
                size={16}
                aria-hidden="true"
              />
              Dashboard
            </span>
          ) : (
            <Link
              to="/admin"
              className="flex items-center
                gap-2 text-muted
                transition-colors
                hover:text-primary"
            >
              <House
                size={16}
                aria-hidden="true"
              />
              Dashboard
            </Link>
          )}
        </li>

        {!isDashboard && currentItem && (
          <li className="flex min-w-0
            items-center gap-2">
            <ChevronRight
              size={14}
              aria-hidden="true"
              className="shrink-0 text-muted"
            />
            <span
              aria-current="page"
              className="truncate
                font-semibold text-heading"
            >
              {currentItem.label}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}

const searchNavigationItems =
  adminNavigation.flatMap(
    (group) => group.items
  );
function AdminSearch({
  open,
  onOpen,
  onClose,
}) {
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] =
    useState(0);

  const keyword = query.trim().toLowerCase();

  const results = searchNavigationItems.filter(
    (item) => {
      const searchableText = [
        item.label,
        item.path,
        adminSearchKeywords[item.path] || "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    }
  );
function closeSearch() {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }

  useClickOutside(
    containerRef,
    (event) => {
      closeSearch();

      if (event.key === "Escape") {
        triggerRef.current?.focus();
      }
    },
    open
  );

  // Ctrl + K keyboard shortcut

  useEffect(() => {
function handleShortcut(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        if (
          document.querySelector(
            '[aria-modal="true"]'
          )
        ) {
          return;
        }

        setQuery("");
        setActiveIndex(0);
        onOpen();
      }
    }

    document.addEventListener(
      "keydown",
      handleShortcut
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleShortcut
      );
    };
  }, [onOpen]);

  // Focus search input when opened

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);
function selectItem(item) {
    if (!item) return;

    navigate(item.path);
    closeSearch();
    triggerRef.current?.focus();
  }
function handleKeyDown(event) {
    if (!results.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((previous) =>
        (previous + 1) % results.length
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((previous) =>
        (previous - 1 + results.length) %
        results.length
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();
      selectItem(results[activeIndex]);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative"
    >

      {/* Search trigger */}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (open) {
            closeSearch();
          } else {
            setQuery("");
            setActiveIndex(0);
            onOpen();
          }
        }}
        aria-label="Search admin modules"
        aria-expanded={open}
        className="flex items-center gap-3
          rounded-lg border border-transparent
          p-2.5 text-muted
          transition-colors
          hover:bg-soft-green
          hover:text-primary
          xl:w-[260px]
          xl:border-[#E2E7E2]
          xl:bg-[#F5F6F4]
          xl:px-4"
      >

        <Search
          size={20}
          className="shrink-0"
        />

        <span className="hidden flex-1
          text-left text-sm xl:block">
          Search modules...
        </span>

        <kbd className="hidden rounded
          border border-[#DCE2DC]
          bg-white px-1.5 py-1
          text-[10px] xl:block">
          Ctrl K
        </kbd>

      </button>

      {/* Search dropdown */}

      {open && (
        <div className="admin-popover-enter
          fixed left-3 right-3 top-[80px]
          z-50 overflow-hidden
          rounded-xl border border-[#E2E7E2]
          bg-white shadow-xl
          sm:absolute sm:left-auto
          sm:right-0 sm:top-full
          sm:mt-3 sm:w-[380px]">

          <div className="flex items-center
            gap-3 border-b border-[#E2E7E2]
            px-4 py-3">

            <Search
              size={20}
              className="shrink-0 text-primary"
            />

            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label="Search management modules"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls="admin-search-results"
              aria-activedescendant={
                results.length
                  ? `admin-search-option-${activeIndex}`
                  : undefined
              }
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search management modules..."
              className="min-w-0 flex-1
                bg-transparent py-2 text-sm
                text-heading outline-none
                placeholder:text-muted"
            />

            <button
              type="button"
              onClick={() => {
                closeSearch();
                triggerRef.current?.focus();
              }}
              aria-label="Close search"
              className="rounded-lg p-1.5
                text-muted hover:bg-soft-green"
            >
              <X size={18} />
            </button>

          </div>

          <div className="px-3 py-3">

            <p className="mb-2 px-2
              text-[10px] font-semibold
              uppercase tracking-wider
              text-muted">

              {query.trim()
                ? "Search Results"
                : "Quick Navigation"}

            </p>

            <div
              id="admin-search-results"
              role="listbox"
              className="max-h-[340px]
                overflow-y-auto"
            >

              {results.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.path}
                    id={`admin-search-option-${index}`}
                    role="option"
                    aria-selected={
                      activeIndex === index
                    }
                    onMouseEnter={() =>
                      setActiveIndex(index)
                    }
                    onClick={() =>
                      selectItem(item)
                    }
                    className={`flex cursor-pointer
                      items-center gap-3
                      rounded-lg px-3 py-3
                      transition-colors
                      ${
                        activeIndex === index
                          ? "bg-soft-green"
                          : ""
                      }`}
                  >

                    <div className="flex h-9 w-9
                      shrink-0 items-center
                      justify-center rounded-lg
                      bg-[#F0F4EF] text-primary">

                      <Icon size={18} />

                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="text-sm
                        font-medium text-heading">
                        {item.label}
                      </p>

                      <p className="mt-1 truncate
                        text-xs text-muted">
                        {item.path}
                      </p>

                    </div>

                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-muted"
                    />

                  </div>
                );
              })}

            </div>

            {results.length === 0 && (
              <div className="flex flex-col
                items-center px-4 py-10
                text-center">

                <SearchX
                  size={32}
                  className="text-muted"
                />

                <p className="mt-4 font-medium
                  text-heading">
                  No modules found
                </p>

                <p className="mt-2 text-xs
                  text-muted">
                  Try a different search keyword.
                </p>

              </div>
            )}

          </div>

          <div className="hidden items-center
            gap-4 border-t border-[#E2E7E2]
            bg-[#F8FAF8] px-4 py-3
            text-[11px] text-muted sm:flex">

            <span>↑ ↓ Navigate</span>
            <span>Enter Select</span>
            <span>Esc Close</span>

          </div>

        </div>
      )}

    </div>
  );
}

const notificationStyles = {
  order: {
    icon: ShoppingBag,
    className: "bg-green-50 text-green-700",
  },
  inventory: {
    icon: TriangleAlert,
    className: "bg-amber-50 text-amber-600",
  },
  customer: {
    icon: UserRoundPlus,
    className: "bg-blue-50 text-blue-600",
  },
  review: {
    icon: Star,
    className: "bg-yellow-50 text-yellow-600",
  },
};
function AdminNotifications({
  open,
  onOpen,
  onClose,
}) {
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  const [notifications, setNotifications] =
    useState(() =>
      adminNotifications.map((item) => ({
        ...item,
      }))
    );

  const [filter, setFilter] =
    useState("all");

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

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const filteredNotifications =
    filter === "unread"
      ? notifications.filter(
          (item) => !item.read
        )
      : notifications;
function markAllAsRead() {
    setNotifications((previous) =>
      previous.map((item) => ({
        ...item,
        read: true,
      }))
    );
  }
function markAsRead(id) {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, read: true }
          : item
      )
    );
  }
function handleNotificationClick(item) {
    markAsRead(item.id);

    onClose();

    if (item.path) {
      navigate(item.path);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative"
    >

      {/* Notification trigger */}

      <button
        ref={triggerRef}
        type="button"
        onClick={open ? onClose : onOpen}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        className={`relative rounded-lg
          p-2.5 transition-colors
          ${
            open
              ? "bg-soft-green text-primary"
              : "text-muted hover:bg-soft-green hover:text-primary"
          }`}
      >

        <Bell size={22} />

        {unreadCount > 0 && (
          <span className="absolute
            -right-0.5 -top-0.5
            flex h-[18px] min-w-[18px]
            items-center justify-center
            rounded-full border-2
            border-white bg-red-500
            px-0.5 text-[9px]
            font-semibold text-white">

            {unreadCount > 99
              ? "99+"
              : unreadCount}

          </span>
        )}

      </button>

      {/* Notification dropdown */}

      {open && (
        <section
          aria-label="Admin notifications"
          className="admin-popover-enter
            fixed left-3 right-3 top-[80px]
            z-50 overflow-hidden
            rounded-xl border border-[#E2E7E2]
            bg-white shadow-xl
            sm:absolute sm:left-auto
            sm:right-0 sm:top-full
            sm:mt-3 sm:w-[390px]"
        >

          {/* Heading */}

          <div className="flex items-start
            justify-between gap-3
            border-b border-[#E2E7E2]
            px-5 py-4">

            <div>

              <h2 className="text-lg
                font-semibold text-heading">
                Notifications
              </h2>

              <p
                aria-live="polite"
                className="mt-1 text-xs
                  text-muted"
              >
                {unreadCount} unread notifications
              </p>

            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                triggerRef.current?.focus();
              }}
              aria-label="Close notifications"
              className="rounded-lg p-2
                text-muted hover:bg-soft-green"
            >
              <X size={18} />
            </button>

          </div>

          {/* Filters */}

          <div className="flex flex-wrap
            items-center justify-between
            gap-2 border-b
            border-[#E2E7E2] px-4 py-3">

            <div className="flex gap-1
              rounded-lg bg-[#F5F6F4] p-1">

              {["all", "unread"].map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={filter === item}
                    onClick={() => setFilter(item)}
                    className={`rounded-md
                      px-3 py-1.5 text-xs
                      font-medium capitalize
                      ${
                        filter === item
                          ? "bg-white text-primary shadow-sm"
                          : "text-muted"
                      }`}
                  >
                    {item}
                  </button>
                )
              )}

            </div>

            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex items-center
                gap-1.5 text-xs
                font-medium text-primary
                hover:underline
                disabled:opacity-40"
            >

              <CheckCheck size={16} />

              Mark all as read

            </button>

          </div>

          {/* Notification list */}

          <div className="max-h-[380px]
            overflow-y-auto">

            {filteredNotifications.map(
              (item) => {
                const style =
                  notificationStyles[item.type] ||
                  {
                    icon: Bell,
                    className:
                      "bg-soft-green text-primary",
                  };

                const Icon = style.icon;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      handleNotificationClick(item)
                    }
                    className={`flex w-full
                      items-start gap-3
                      border-b border-[#EEF1EE]
                      px-4 py-4 text-left
                      transition-colors
                      hover:bg-[#F0F5EF]
                      ${
                        item.read
                          ? "bg-white"
                          : "bg-[#F5F9F4]"
                      }`}
                  >

                    <div
                      className={`flex h-10 w-10
                        shrink-0 items-center
                        justify-center rounded-xl
                        ${style.className}`}
                    >
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="text-sm
                        font-medium text-heading">
                        {item.title}
                      </p>

                      <p className="mt-1 text-xs
                        leading-5 text-muted">
                        {item.message}
                      </p>

                      <p className="mt-2
                        text-[11px] text-muted">
                        {item.time}
                      </p>

                    </div>

                    {!item.read && (
                      <span
                        aria-label="Unread"
                        className="mt-2 h-2 w-2
                          shrink-0 rounded-full
                          bg-primary"
                      />
                    )}

                  </button>
                );
              }
            )}

            {/* Empty notification state */}

            {filteredNotifications.length === 0 && (
              <div className="flex flex-col
                items-center px-6 py-12
                text-center">

                <div className="flex h-16 w-16
                  items-center justify-center
                  rounded-full bg-soft-green">

                  <BellOff
                    size={28}
                    className="text-primary"
                  />

                </div>

                <h3 className="mt-4
                  font-medium text-heading">
                  You're all caught up!
                </h3>

                <p className="mt-2
                  text-xs text-muted">
                  No notifications to display.
                </p>

              </div>
            )}

          </div>

          <div className="bg-[#F8FAF8]
            px-4 py-3 text-center
            text-[11px] text-muted">

            Demo notifications

          </div>

        </section>
      )}

    </div>
  );
}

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
function AdminProfileMenu({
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

export default function AdminHeader({
  onToggleSidebar,
  onOpenMobile,
}) {
  const location = useLocation();

  const [panelState, setPanelState] =
    useState({
      panel: null,
      locationKey: location.key,
    });

  const activePanel =
    panelState.locationKey === location.key
      ? panelState.panel
      : null;

  const openSearch = useCallback(() => {
    setPanelState({
      panel: "search",
      locationKey: location.key,
    });
  }, [location.key]);

  const openNotifications = useCallback(() => {
    setPanelState({
      panel: "notifications",
      locationKey: location.key,
    });
  }, [location.key]);

  const openProfile = useCallback(() => {
    setPanelState({
      panel: "profile",
      locationKey: location.key,
    });
  }, [location.key]);

  const closePanel = useCallback(() => {
    setPanelState({
      panel: null,
      locationKey: location.key,
    });
  }, [location.key]);

  return (
    <header className="sticky top-0 z-30
      flex min-h-[72px] items-center
      justify-between gap-2
      border-b border-[#E2E7E2]
      bg-white px-3
      sm:gap-4 sm:px-6 lg:px-8">

      {/* Left section */}

      <div className="flex min-w-0
        flex-1 items-center gap-2
        sm:gap-4">

        {/* Mobile sidebar toggle */}

        <button
          type="button"
          onClick={() => {
            closePanel();
            onOpenMobile();
          }}
          aria-label="Open admin navigation"
          className="shrink-0 rounded-lg
            p-2 text-heading
            transition-colors
            hover:bg-soft-green lg:hidden"
        >

          <Menu size={23} />

        </button>

        {/* Desktop sidebar toggle */}

        <button
          type="button"
          onClick={() => {
            closePanel();
            onToggleSidebar();
          }}
          aria-label="Toggle admin sidebar"
          className="hidden shrink-0
            rounded-lg p-2.5
            text-heading
            transition-colors
            hover:bg-soft-green lg:block"
        >

          <PanelLeft size={21} />

        </button>

        <div className="hidden h-7
          w-px shrink-0 bg-[#E2E7E2]
          sm:block"
        />

        {/* Dynamic breadcrumbs */}

        <AdminBreadcrumb />

      </div>

      {/* Right section */}

      <div className="flex shrink-0
        items-center gap-1 sm:gap-3">

        <AdminSearch
          open={activePanel === "search"}
          onOpen={openSearch}
          onClose={closePanel}
        />

        <AdminNotifications
          open={activePanel === "notifications"}
          onOpen={openNotifications}
          onClose={closePanel}
        />

        <div className="hidden h-9
          w-px bg-[#E2E7E2] sm:block"
        />

        <AdminProfileMenu
          open={activePanel === "profile"}
          onOpen={openProfile}
          onClose={closePanel}
        />

      </div>

    </header>
  );
}
