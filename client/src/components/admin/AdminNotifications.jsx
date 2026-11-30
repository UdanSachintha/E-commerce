
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Bell,
  BellOff,
  ShoppingBag,
  TriangleAlert,
  UserRoundPlus,
  Star,
  CheckCheck,
  X,
} from "lucide-react";

import { adminNotifications } from
  "../../data/adminNotifications";

import useClickOutside from
  "../../hooks/useClickOutside";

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

export default function AdminNotifications({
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
