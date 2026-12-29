import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  Bell,
  Mail,
  CheckCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Trash2,
  LoaderCircle,
  WifiOff,
  X,
  Settings,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

import useNotifications from "../../hooks/useNotifications";

import {
  getNotifications,
  getNotificationError,
} from "../../services/notificationApi";

import {
  NotificationRow,
  NotificationSkeleton,
  NotificationEmpty,
  NotificationError,
  getNotificationCategories,
  getSafeNotificationPath,
} from "../../components/common/NotificationBell";

const NOTIFICATION_PAGE_CONFIG = {
  customer: {
    title: "Notifications",
    description:
      "Stay updated with your orders, payments and reviews.",
    homePath: "/shop",
    homeLabel: "Home",
    parentPath: "/account",
    parentLabel: "My Account",
    settingsPath: "/account",
    background: "bg-[#F8F7F4]",
    headingStyle:
      "font-serif text-3xl sm:text-4xl",
  },

  admin: {
    title: "Notifications",
    description:
      "Manage store activity, order updates, inventory alerts and customer notifications.",
    homePath: "/admin",
    homeLabel: "Dashboard",
    parentPath: null,
    parentLabel: null,
    settingsPath: "/admin/settings",
    background: "bg-[#F5F6F4]",
    headingStyle: "text-2xl sm:text-3xl",
  },
};

const PAGE_SIZE = 10;

const READ_STATUS_OPTIONS = [
  { value: "all", label: "All notifications" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "unread-first", label: "Unread first" },
];

const PRIMARY_BUTTON = `
  inline-flex items-center justify-center gap-2
  rounded-xl bg-[#1F483A] px-4 py-3
  text-sm font-medium text-white
  transition-colors hover:bg-[#16372B]
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

const SECONDARY_BUTTON = `
  inline-flex items-center justify-center gap-2
  rounded-xl border border-[#DCDDD7]
  bg-white px-4 py-3 text-sm font-medium
  text-[#1F483A] transition-colors
  hover:bg-[#E8EEE5]
  disabled:cursor-not-allowed
  disabled:opacity-50
`;

function getValidOption(value, options, fallback) {
  return options.some(
    (option) => option.value === value
  )
    ? value
    : fallback;
}

function getPage(value) {
  const page = Number(value);

  return Number.isSafeInteger(page) &&
    page >= 1 &&
    page <= 10000
    ? page
    : 1;
}

function SummaryCard({
  label,
  value,
  icon: Icon,
}) {
  return (
    <div
      className="
        flex items-center gap-4
        rounded-2xl border
        border-[#DCDDD7] bg-white
        p-4 sm:p-6
      "
    >
      <div
        className="
          flex h-12 w-12 shrink-0
          items-center justify-center
          rounded-xl bg-[#E8EEE5]
          text-[#1F483A]
        "
      >
        <Icon size={23} />
      </div>

      <div>
        <p className="text-xs text-[#737D76] sm:text-sm">
          {label}
        </p>

        <p
          className="
            mt-1 text-2xl font-semibold
            text-[#1D392F] sm:text-3xl
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}) {
  return (
    <label className="block min-w-0">
      <span
        className="
          mb-2 block text-xs font-medium
          text-[#737D76]
        "
      >
        {label}
      </span>

      <div className="relative">
        <select
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="
            w-full appearance-none rounded-xl
            border border-[#DCDDD7]
            bg-white py-3 pl-3 pr-9
            text-sm text-[#1D392F]
            outline-none
            focus:border-[#1F483A]
            focus:ring-1 focus:ring-[#1F483A]
          "
        >
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="
            pointer-events-none absolute
            right-3 top-1/2
            -translate-y-1/2
            text-[#737D76]
          "
        />
      </div>
    </label>
  );
}

function NotificationPagination({
  pagination,
  loading,
  onPageChange,
}) {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  const {
    page,
    totalPages,
    total,
    limit,
  } = pagination;

  const start = (page - 1) * limit + 1;

  const end = Math.min(page * limit, total);

  return (
    <nav
      aria-label="Notification pagination"
      className="
        flex flex-col items-center
        justify-between gap-4
        border-t border-[#DCDDD7]
        pt-5 sm:flex-row
      "
    >
      <p className="text-sm text-[#737D76]">
        Showing {start}–{end} of {total}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={loading || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={SECONDARY_BUTTON}
        >
          <ChevronLeft size={17} />
        </button>

        <span
          className="
            px-3 text-sm font-medium
            text-[#1F483A]
          "
        >
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          aria-label="Next page"
          disabled={loading || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={SECONDARY_BUTTON}
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </nav>
  );
}

function DeleteNotificationDialog({
  notification,
  busy,
  onClose,
  onConfirm,
}) {
  const dialogRef = useRef(null);

  const cancelRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (notification && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    }

    if (!notification && dialog.open) {
      dialog.close();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, [notification]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-notification-heading"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        w-[calc(100%-2rem)] max-w-md
        rounded-2xl border-0
        bg-white p-6 shadow-2xl
        backdrop:bg-black/40
      "
    >
      {notification && (
        <>
          <div className="flex items-start justify-between">
            <div
              className="
                flex h-12 w-12 items-center
                justify-center rounded-full
                bg-red-50 text-red-600
              "
            >
              <Trash2 size={23} />
            </div>

            <button
              type="button"
              aria-label="Close delete confirmation"
              disabled={busy}
              onClick={onClose}
              className="text-gray-500"
            >
              <X size={20} />
            </button>
          </div>

          <h2
            id="delete-notification-heading"
            className="
              mt-4 text-xl font-semibold
              text-[#1D392F]
            "
          >
            Delete notification?
          </h2>

          <p className="mt-2 text-sm text-[#737D76]">
            This notification will be removed from
            your notification centre.
          </p>

          <p
            className="
              mt-3 break-words rounded-lg
              bg-[#F8F7F4] p-3
              text-sm font-medium text-[#1D392F]
            "
          >
            {notification.title}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              ref={cancelRef}
              type="button"
              disabled={busy}
              onClick={onClose}
              className={SECONDARY_BUTTON}
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className="
                inline-flex items-center
                justify-center gap-2
                rounded-xl bg-red-600
                px-4 py-3 text-sm
                font-medium text-white
                hover:bg-red-700
                disabled:opacity-50
              "
            >
              {busy && (
                <LoaderCircle
                  size={16}
                  className="animate-spin"
                />
              )}

              Delete
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}

export default function Notifications({
  role = "customer",
}) {
  const configuration =
    NOTIFICATION_PAGE_CONFIG[role] ||
    NOTIFICATION_PAGE_CONFIG.customer;

  const categories =
    getNotificationCategories(role);

  const PageContainer =
    role === "admin" ? "div" : "main";

  const navigate = useNavigate();

  const { clearSession } = useAuth();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const {
    scopeKey,
    enabled,
    unreadCount,
    online,
    revision,
    isBusy,
    busyAction,
    refreshing,
    invalidateNotifications,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    removeNotification,
  } = useNotifications();

  const category = getValidOption(
    searchParams.get("category"),
    categories,
    "all"
  );

  const readStatus = getValidOption(
    searchParams.get("readStatus"),
    READ_STATUS_OPTIONS,
    "all"
  );

  const sort = getValidOption(
    searchParams.get("sort"),
    SORT_OPTIONS,
    "newest"
  );

  const page = getPage(
    searchParams.get("page")
  );

  const hasFilters =
    category !== "all" ||
    readStatus !== "all" ||
    sort !== "newest";

  const queryKey = JSON.stringify([
    scopeKey,
    category,
    readStatus,
    sort,
    page,
  ]);

  const [listState, setListState] = useState({
    key: null,
    notifications: [],
    pagination: null,
    loading: true,
    error: null,
  });

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [totalState, setTotalState] =
    useState(null);

  const currentState =
    listState.key === queryKey
      ? listState
      : {
          notifications: [],
          pagination: null,
          loading: true,
          error: null,
        };

  const {
    notifications,
    pagination,
    loading,
    error,
  } = currentState;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    setListState((previous) => ({
      key: queryKey,

      notifications:
        previous.key === queryKey
          ? previous.notifications
          : [],

      pagination:
        previous.key === queryKey
          ? previous.pagination
          : null,

      loading: true,
      error: null,
    }));

    async function loadNotifications() {
      try {
        const params = {
          page,
          limit: PAGE_SIZE,
          sort,
        };

        if (category !== "all") {
          params.category = category;
        }

        if (readStatus !== "all") {
          params.readStatus = readStatus;
        }

        const response = await getNotifications(
          params,
          controller.signal
        );

        if (!active || controller.signal.aborted) {
          return;
        }

        if (
          !Array.isArray(response.notifications) ||
          !response.pagination
        ) {
          throw new Error(
            "Invalid notification list response."
          );
        }

        const totalPages = Math.max(
          1,
          response.pagination.totalPages
        );

        if (page > totalPages) {
          setSearchParams(
            (previous) => {
              const next =
                new URLSearchParams(previous);

              if (totalPages === 1) {
                next.delete("page");
              } else {
                next.set(
                  "page",
                  String(totalPages)
                );
              }

              return next;
            },
            { replace: true }
          );

          return;
        }

        setListState({
          key: queryKey,
          notifications: response.notifications,
          pagination: response.pagination,
          loading: false,
          error: null,
        });
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted ||
          error?.code === "ERR_CANCELED"
        ) {
          return;
        }

        if (error?.response?.status === 401) {
          clearSession?.();
        }

        setListState((previous) => ({
          ...previous,
          loading: false,
          error: getNotificationError(error),
        }));
      }
    }

    void loadNotifications();

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    enabled,
    queryKey,
    category,
    readStatus,
    sort,
    page,
    revision,
    clearSession,
    setSearchParams,
  ]);

  // Obtain the overall notification total separately
  // from the filtered list.

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    getNotifications(
      {
        page: 1,
        limit: 1,
      },
      controller.signal
    )
      .then((response) => {
        if (
          active &&
          Number.isInteger(
            response.pagination?.total
          )
        ) {
          setTotalState({
            scopeKey,
            total: response.pagination.total,
          });
        }
      })
      .catch((error) => {
        if (
          active &&
          !controller.signal.aborted &&
          error?.response?.status === 401
        ) {
          clearSession?.();
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [
    enabled,
    scopeKey,
    revision,
    clearSession,
  ]);

  const totalNotifications =
    totalState?.scopeKey === scopeKey
      ? totalState.total
      : "—";

  function updateFilter(name, value) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (
        value === "all" ||
        (name === "sort" && value === "newest")
      ) {
        next.delete(name);
      } else {
        next.set(name, value);
      }

      next.delete("page");

      return next;
    });
  }

  function changePage(nextPage) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (nextPage <= 1) {
        next.delete("page");
      } else {
        next.set("page", String(nextPage));
      }

      return next;
    });
  }

  function resetFilters() {
    setSearchParams({});
  }

  async function handleOpen(notification) {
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

    if (path) {
      navigate(path);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) {
      return;
    }

    const success = await removeNotification(
      deleteTarget._id
    );

    if (success) {
      setDeleteTarget(null);
    }
  }

  return (
    <PageContainer
      className={`
        min-h-screen px-4 py-6
        sm:px-6 lg:px-8
        ${configuration.background}
      `}
    >
      <div
        className={`
          mx-auto w-full
          ${
            role === "admin"
              ? "max-w-[1440px]"
              : "max-w-6xl"
          }
        `}
      >
        <nav
          aria-label="Breadcrumb"
          className="
            mb-6 flex flex-wrap items-center
            gap-2 text-xs text-[#737D76]
          "
        >
          <Link
            to={configuration.homePath}
            className="hover:underline"
          >
            {configuration.homeLabel}
          </Link>

          <span aria-hidden="true">/</span>

          {configuration.parentPath && (
            <>
              <Link
                to={configuration.parentPath}
                className="hover:underline"
              >
                {configuration.parentLabel}
              </Link>

              <span aria-hidden="true">/</span>
            </>
          )}

          <span
            aria-current="page"
            className="font-medium text-[#1F483A]"
          >
            Notifications
          </span>
        </nav>

        <header
          className="
            mb-7 flex flex-col justify-between
            gap-4 xl:flex-row xl:items-center
          "
        >
          <div>
            <h1
              className={`
                font-semibold text-[#1D392F]
                ${configuration.headingStyle}
              `}
            >
              {configuration.title}
            </h1>

            <p
              className="
                mt-2 max-w-2xl
                text-sm leading-relaxed
                text-[#737D76]
              "
            >
              {configuration.description}
            </p>
          </div>

          <div
            className="
              flex flex-wrap items-center gap-3
            "
          >
            {role === "admin" && (
              <Link
                to={configuration.settingsPath}
                className={SECONDARY_BUTTON}
              >
                <Settings size={17} />

                Notification preferences
              </Link>
            )}

            <button
              type="button"
              onClick={invalidateNotifications}
              disabled={refreshing || !online}
              className={SECONDARY_BUTTON}
            >
              <RefreshCw
                size={17}
                className={
                  refreshing ? "animate-spin" : ""
                }
              />
              Refresh
            </button>
          </div>
        </header>

        {!online && (
          <div
            role="status"
            className="
              mb-5 flex items-center gap-2
              rounded-xl border border-amber-200
              bg-amber-50 p-4
              text-sm text-amber-800
            "
          >
            <WifiOff size={19} />

            You are offline. Notifications will
            refresh when you reconnect.
          </div>
        )}

        <section
          aria-label="Notification summary"
          className="
            mb-6 grid grid-cols-2 gap-3 sm:gap-5
          "
        >
          <SummaryCard
            label="Total notifications"
            value={totalNotifications}
            icon={Bell}
          />

          <SummaryCard
            label="Unread notifications"
            value={unreadCount}
            icon={Mail}
          />
        </section>

        <section
          className="
            rounded-2xl border
            border-[#DCDDD7] bg-white
            p-4 sm:p-6
          "
        >
          <div
            className="
              mb-5 flex flex-col gap-4
              lg:flex-row lg:items-center
              lg:justify-between
            "
          >
            <div
              className="
                flex flex-wrap gap-2
                rounded-xl bg-[#F8F7F4] p-1
              "
            >
              {READ_STATUS_OPTIONS.map(
                (option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={
                      readStatus === option.value
                    }
                    onClick={() =>
                      updateFilter(
                        "readStatus",
                        option.value
                      )
                    }
                    className={`
                      rounded-lg px-3 py-2.5
                      text-xs font-medium
                      transition-colors sm:text-sm
                      ${
                        readStatus === option.value
                          ? "bg-[#1F483A] text-white"
                          : "text-[#737D76] hover:text-[#1F483A]"
                      }
                    `}
                  >
                    {option.value === "unread"
                      ? `Unread (${unreadCount})`
                      : option.label}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              disabled={
                isBusy ||
                unreadCount === 0 ||
                !online
              }
              onClick={markAllAsRead}
              className={PRIMARY_BUTTON}
            >
              {busyAction === "read-all" ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <CheckCheck size={18} />
              )}

              Mark all as read
            </button>
          </div>

          <div
            className="
              mb-6 grid grid-cols-1 gap-4
              sm:grid-cols-2
            "
          >
            <FilterSelect
              label="Category"
              value={category}
              options={categories}
              onChange={(value) =>
                updateFilter("category", value)
              }
            />

            <FilterSelect
              label="Sort by"
              value={sort}
              options={SORT_OPTIONS}
              onChange={(value) =>
                updateFilter("sort", value)
              }
            />
          </div>

          <div
            className="
              mb-4 flex items-center
              justify-between gap-3
            "
          >
            <p
              aria-live="polite"
              className="text-sm text-[#737D76]"
            >
              {pagination
                ? `${pagination.total} notifications`
                : "Notifications"}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="
                  text-sm font-medium
                  text-[#1F483A] hover:underline
                "
              >
                Clear filters
              </button>
            )}
          </div>

          {error && (
            <div className="mb-4">
              <NotificationError
                message={error}
                onRetry={invalidateNotifications}
              />
            </div>
          )}

          {loading && notifications.length === 0 ? (
            <NotificationSkeleton count={5} />
          ) : notifications.length > 0 ? (
            <div
              aria-busy={loading}
              className="space-y-3"
            >
              {notifications.map((notification) => (
                <NotificationRow
                  key={notification._id}
                  notification={notification}
                  role={role}
                  busy={isBusy || !online}
                  onOpen={handleOpen}
                  onRead={markAsRead}
                  onUnread={markAsUnread}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          ) : !error ? (
            <NotificationEmpty
              filtered={hasFilters}
              onReset={resetFilters}
            />
          ) : null}

          <div className="mt-6">
            <NotificationPagination
              pagination={pagination}
              loading={loading}
              onPageChange={changePage}
            />
          </div>
        </section>
      </div>

      <DeleteNotificationDialog
        notification={deleteTarget}
        busy={isBusy}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </PageContainer>
  );
}