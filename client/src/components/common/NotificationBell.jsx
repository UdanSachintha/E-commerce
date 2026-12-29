import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Bell,
  ShoppingBag,
  Wallet,
  Star,
  Package,
  UserRound,
  ChartNoAxesCombined,
  Check,
  CheckCheck,
  Mail,
  Trash2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  X,
  Settings,
} from "lucide-react";

import useNotifications from "../../hooks/useNotifications";

export const NOTIFICATION_CATEGORIES = [
  {
    value: "all",
    label: "All categories",
  },
  {
    value: "order",
    label: "Orders",
  },
  {
    value: "payment",
    label: "Payments",
  },
  {
    value: "review",
    label: "Reviews",
  },
  {
    value: "inventory",
    label: "Inventory",
  },
  {
    value: "customer",
    label: "Customers",
  },
  {
    value: "report",
    label: "Reports",
  },
];

export function getNotificationCategories(
  role = "customer"
) {
  if (role === "admin") {
    return NOTIFICATION_CATEGORIES;
  }

  return NOTIFICATION_CATEGORIES
    .filter((category) =>
      [
        "all",
        "order",
        "payment",
        "review",
        "customer",
      ].includes(category.value)
    )
    .map((category) =>
      category.value === "customer"
        ? {
            ...category,
            label: "Account",
          }
        : category
    );
}

const CATEGORY_STYLES = {
  order: {
    icon: ShoppingBag,
    style: "bg-[#E8EEE5] text-[#1F483A]",
  },

  payment: {
    icon: Wallet,
    style: "bg-emerald-50 text-emerald-700",
  },

  review: {
    icon: Star,
    style: "bg-amber-50 text-amber-700",
  },

  inventory: {
    icon: Package,
    style: "bg-orange-50 text-orange-700",
  },

  customer: {
    icon: UserRound,
    style: "bg-blue-50 text-blue-700",
  },

  report: {
    icon: ChartNoAxesCombined,
    style: "bg-purple-50 text-purple-700",
  },
};

export function formatNotificationDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const minutes = Math.max(
    0,
    Math.floor(
      (Date.now() - date.getTime()) / 60000
    )
  );

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(date);
}

export function getSafeNotificationPath(
  actionUrl,
  role = "customer"
) {
  if (!["customer", "admin"].includes(role)) {
    return null;
  }

  if (
    typeof actionUrl !== "string" ||
    actionUrl.length > 500 ||
    !actionUrl.startsWith("/") ||
    actionUrl.startsWith("//") ||
    /[\\%\u0000-\u0020\u007f]/.test(actionUrl)
  ) {
    return null;
  }

  const rawPath = actionUrl.split(/[?#]/)[0];

  if (
    rawPath.split("/").some(
      (segment) =>
        segment === "." || segment === ".."
    )
  ) {
    return null;
  }

  try {
    const url = new URL(
      actionUrl,
      window.location.origin
    );

    if (url.origin !== window.location.origin) {
      return null;
    }

    const customerPaths = [
      /^\/shop$/,
      /^\/products$/,
      /^\/products\/[a-zA-Z0-9_-]+$/,
      /^\/orders$/,
      /^\/orders\/[a-fA-F0-9]{24}$/,
      /^\/account$/,
      /^\/notifications$/,
    ];

    const adminPaths = [
      /^\/admin$/,
      /^\/admin\/orders$/,
      /^\/admin\/orders\/[a-fA-F0-9]{24}$/,
      /^\/admin\/products$/,
      /^\/admin\/products\/[a-fA-F0-9]{24}\/edit$/,
      /^\/admin\/inventory$/,
      /^\/admin\/customers$/,
      /^\/admin\/reviews$/,
      /^\/admin\/analytics$/,
      /^\/admin\/notifications$/,
      /^\/admin\/settings$/,
    ];

    const allowedPaths =
      role === "admin"
        ? adminPaths
        : customerPaths;

    const allowed = allowedPaths.some(
      (pattern) => pattern.test(url.pathname)
    );

    if (!allowed) {
      return null;
    }

    const allowedHash =
      role === "customer" &&
      ["#reviews", "#order-reviews"].includes(
        url.hash
      )
        ? url.hash
        : "";

    return url.pathname + allowedHash;
  } catch {
    return null;
  }
}

export function NotificationIcon({ category }) {
  const configuration =
    CATEGORY_STYLES[category] || {
      icon: Bell,
      style: "bg-gray-100 text-gray-600",
    };

  const Icon = configuration.icon;

  return (
    <div
      className={`
        flex h-11 w-11 shrink-0 items-center
        justify-center rounded-xl
        ${configuration.style}
      `}
    >
      <Icon size={20} aria-hidden="true" />
    </div>
  );
}

const PRIORITY_STYLES = {
  low: {
    label: "Low",
    className: "bg-gray-100 text-gray-600",
  },

  normal: {
    label: "Normal",
    className: "bg-[#E8EEE5] text-[#1F483A]",
  },

  high: {
    label: "High",
    className: "bg-amber-100 text-amber-800",
  },

  urgent: {
    label: "Urgent",
    className: "bg-red-100 text-red-700",
  },

  critical: {
    label: "Critical",
    className: "bg-red-100 text-red-700",
  },
};

export function NotificationPriorityBadge({
  priority,
}) {
  const configuration =
    PRIORITY_STYLES[priority];

  if (!configuration) {
    return null;
  }

  return (
    <span
      className={`
        inline-flex shrink-0 items-center
        rounded-md px-2 py-1
        text-[10px] font-semibold
        ${configuration.className}
      `}
    >
      {configuration.label}
    </span>
  );
}

export function NotificationRow({
  notification,
   role = "customer",
  compact = false,
  busy = false,
  onOpen,
  onRead,
  onUnread,
  onDelete,
}) {
  const unread = !notification.isRead;

 const categoryLabel =
  getNotificationCategories(role).find(
    (category) =>
      category.value === notification.category
  )?.label || "Notification";

const safeActionPath = getSafeNotificationPath(
  notification.actionUrl,
  role
);

  return (
    <article
      className={`
        rounded-xl border transition-colors
        ${
          unread
            ? "border-[#D7E2D5] bg-[#EEF3EB]"
            : "border-[#E2E7E2] bg-white"
        }
        ${compact ? "p-3" : "p-4 sm:p-5"}
      `}
    >
      <div className="flex items-start gap-3">
        <NotificationIcon
          category={notification.category}
        />

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpen(notification)}
            disabled={busy}
            className="
              block w-full text-left
              disabled:cursor-not-allowed
            "
          >
            <div className="flex flex-wrap items-center gap-2">
  <h3
    className={`
      break-words text-sm text-[#1D392F]
      ${
        unread
          ? "font-semibold"
          : "font-medium"
      }
    `}
  >
    {notification.title}
  </h3>

  {role === "admin" && (
    <NotificationPriorityBadge
      priority={notification.priority}
    />
  )}

  {unread && (
    <span
      aria-label="Unread"
      className="
        h-2 w-2 shrink-0
        rounded-full bg-[#1F483A]
      "
    />
  )}
</div>

            <p
              className={`
                mt-1 break-words text-sm
                leading-relaxed text-[#737D76]
                ${compact ? "line-clamp-2" : ""}
              `}
            >
              {notification.message}
            </p>

            <div
              className="
                mt-2 flex flex-wrap items-center
                gap-2 text-xs text-[#737D76]
              "
            >
              {!compact && (
                <>
                  <span>{categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}

              <time
                dateTime={notification.createdAt}
              >
                {formatNotificationDate(
                  notification.createdAt
                )}
              </time>
            </div>
          </button>

          {!compact && (
            <div
              className="
                mt-4 flex flex-wrap
                items-center gap-3
              "
            >
              {safeActionPath && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onOpen(notification)}
                  className="
                    inline-flex items-center gap-1
                    text-xs font-semibold
                    text-[#1F483A]
                    hover:underline
                    disabled:opacity-50
                  "
                >
                  View details
                  <ArrowRight size={14} />
                </button>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  unread
                    ? onRead(notification._id)
                    : onUnread(notification._id)
                }
                className="
                  inline-flex items-center gap-1
                  text-xs text-[#52675C]
                  hover:text-[#1F483A]
                  disabled:opacity-50
                "
              >
                {unread ? (
                  <Check size={15} />
                ) : (
                  <Mail size={15} />
                )}

                {unread
                  ? "Mark as read"
                  : "Mark as unread"}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => onDelete(notification)}
                className="
                  inline-flex items-center gap-1
                  text-xs text-red-600
                  hover:text-red-800
                  disabled:opacity-50
                "
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function NotificationSkeleton({
  count = 3,
}) {
  return (
    <div
      role="status"
      aria-label="Loading notifications"
      className="space-y-3"
    >
      {Array.from({ length: count }).map(
        (_, index) => (
          <div
            key={index}
            className="
              flex animate-pulse gap-3
              rounded-xl border
              border-[#E2E7E2] bg-white p-4
            "
          >
            <div
              className="
                h-11 w-11 shrink-0
                rounded-xl bg-gray-200
              "
            />

            <div className="flex-1 space-y-3">
              <div className="h-3 w-2/3 rounded bg-gray-200" />

              <div className="h-3 w-full rounded bg-gray-100" />

              <div className="h-2 w-1/3 rounded bg-gray-100" />
            </div>
          </div>
        )
      )}
    </div>
  );
}

export function NotificationEmpty({
  filtered = false,
  onReset,
}) {
  return (
    <div className="px-4 py-10 text-center">
      <div
        className="
          mx-auto flex h-16 w-16
          items-center justify-center
          rounded-full bg-[#E8EEE5]
          text-[#1F483A]
        "
      >
        <Bell size={28} />
      </div>

      <h3
        className="
          mt-4 font-semibold text-[#1D392F]
        "
      >
        {filtered
          ? "No matching notifications"
          : "You're all caught up!"}
      </h3>

      <p
        className="
          mx-auto mt-2 max-w-xs
          text-sm text-[#737D76]
        "
      >
        {filtered
          ? "Try changing your notification filters."
          : "Your latest updates will appear here."}
      </p>

      {filtered && onReset && (
        <button
          type="button"
          onClick={onReset}
          className="
            mt-4 text-sm font-semibold
            text-[#1F483A] hover:underline
          "
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export function NotificationError({
  message,
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="
        rounded-xl border border-red-100
        bg-red-50 p-4
      "
    >
      <div className="flex items-start gap-2">
        <AlertCircle
          size={19}
          className="shrink-0 text-red-600"
        />

        <p className="text-sm text-red-700">
          {message}
        </p>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="
            mt-3 text-sm font-semibold
            text-red-700 hover:underline
          "
        >
          Try again
        </button>
      )}
    </div>
  );
}

export default function NotificationBell({
  role = "customer",
  className = "",
}) {
  const navigate = useNavigate();

  const {
    recentNotifications,
    unreadCount,
    loading,
    refreshing,
    error,
    online,
    enabled,
    isBusy,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const [open, setOpen] = useState(false);

  const containerRef = useRef(null);

  const triggerRef = useRef(null);

  const dropdownId = useId();

  const headingId = useId();

  const notificationsPath =
    role === "admin"
      ? "/admin/notifications"
      : "/notifications";

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleOutsideClick(event) {
      if (
        !containerRef.current?.contains(
          event.target
        )
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [open]);

  async function handleOpenNotification(
    notification
  ) {
    if (!notification.isRead) {
      const success = await markAsRead(
        notification._id
      );

      if (!success) {
        return;
      }
    }

    const path = getSafeNotificationPath(
      notification.actionUrl,
      role
    );

    setOpen(false);

    navigate(path || notificationsPath);
  }

  function toggleDropdown() {
    if (!open) {
      void refreshNotifications();
    }

    setOpen((previous) => !previous);
  }

  if (!enabled) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleDropdown}
        aria-label={
          `Notifications, ${unreadCount} unread`
        }
        aria-expanded={open}
        aria-controls={open ? dropdownId : undefined}
        className="
          relative flex h-10 w-10
          items-center justify-center
          rounded-full transition-colors
          hover:bg-black/5
          focus-visible:outline-2
          focus-visible:outline-offset-2
        "
      >
        <Bell size={23} strokeWidth={1.7} />

        {unreadCount > 0 && (
          <span
            className="
              absolute right-0 top-0
              flex h-[19px] min-w-[19px]
              items-center justify-center
              rounded-full bg-red-600
              px-1 text-[10px]
              font-semibold text-white
            "
          >
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          id={dropdownId}
          aria-labelledby={headingId}
          className="
            fixed left-3 right-3 top-16
            z-50 overflow-hidden
            rounded-2xl border
            border-[#DCDDD7] bg-white
            text-[#1D392F] shadow-xl
            sm:absolute sm:left-auto
            sm:right-0 sm:top-full
            sm:mt-3 sm:w-[380px]
          "
        >
          <div
            className="
              flex items-start justify-between
              gap-3 border-b
              border-[#E2E7E2] p-4
            "
          >
            <div>
              <h2
                id={headingId}
                className="font-semibold"
              >
                Notifications
              </h2>

              <p
                className="
                  mt-1 text-xs text-[#737D76]
                "
              >
                {unreadCount} unread notifications
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Mark all notifications as read"
                title="Mark all as read"
                disabled={
                  isBusy ||
                  !online ||
                  unreadCount === 0
                }
                onClick={markAllAsRead}
                className="
                  rounded-lg p-2
                  text-[#1F483A]
                  hover:bg-[#E8EEE5]
                  disabled:opacity-40
                "
              >
                <CheckCheck size={19} />
              </button>

              <button
                type="button"
                aria-label="Refresh notifications"
                disabled={refreshing || !online}
                onClick={refreshNotifications}
                className="
                  rounded-lg p-2
                  hover:bg-[#E8EEE5]
                  disabled:opacity-40
                "
              >
                <RefreshCw
                  size={17}
                  className={
                    refreshing ? "animate-spin" : ""
                  }
                />
              </button>

              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className="
                  rounded-lg p-2
                  hover:bg-[#E8EEE5]
                "
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div
            className="
              max-h-[min(55vh,420px)]
              space-y-2 overflow-y-auto p-3
            "
          >
            {error && (
              <NotificationError
                message={error}
                onRetry={refreshNotifications}
              />
            )}

            {loading ? (
              <NotificationSkeleton />
            ) : recentNotifications.length > 0 ? (
              recentNotifications.map(
                (notification) => (
                  <NotificationRow
                    key={notification._id}
                    notification={notification}
                    role={role}
                    compact
                    busy={isBusy || !online}
                    onOpen={handleOpenNotification}
                  />
                )
              )
            ) : !error ? (
              <NotificationEmpty />
            ) : null}
          </div>

          <div
            className="
              border-t border-[#E2E7E2] p-3
            "
          >
            <Link
              to={notificationsPath}
              onClick={() => setOpen(false)}
              className="
                flex items-center justify-center
                gap-2 rounded-xl bg-[#1F483A]
                px-4 py-3 text-sm font-medium
                text-white transition-colors
                hover:bg-[#16372B]
              "
            >
              View all notifications
              <ArrowRight size={16} />
            </Link>

            {role === "admin" && (
              <Link
                to="/admin/settings"
                onClick={() => setOpen(false)}
                className="
                  mt-2 flex items-center
                  justify-center gap-2
                  rounded-xl px-4 py-2.5
                  text-xs font-medium
                  text-[#737D76]
                  transition-colors
                  hover:bg-[#E8EEE5]
                  hover:text-[#1F483A]
                "
              >
                <Settings size={15} />

                Notification preferences
              </Link>
            )}
          </div>
        </section>
      )}
    </div>
  );
}