import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import toast from "react-hot-toast";

import useAuth from "../../auth/hooks/useAuth";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markNotificationAsUnread,
  markAllNotificationsAsRead,
  deleteNotification,
  getNotificationError,
} from "../services/notificationApi";

export const NotificationContext = createContext(null);

export const NOTIFICATION_POLL_INTERVAL = 30000;

const CHANNEL_NAME = "velora-notifications";

const STORAGE_KEY = "velora-notification-sync";

const INITIAL_STATE = {
  recentNotifications: [],
  unreadCount: 0,
  loading: true,
  refreshing: false,
  error: null,
  lastUpdatedAt: null,
};

function isCancelled(error) {
  return (
    error?.code === "ERR_CANCELED" ||
    error?.name === "AbortError" ||
    error?.name === "CanceledError"
  );
}

export function NotificationProvider({ children }) {
  const {
    user,
    loading: authLoading,
    clearSession,
  } = useAuth();

  const userId = user?.id || user?._id;

  const enabled =
    !authLoading &&
    Boolean(userId) &&
    ["customer", "admin"].includes(user?.role);

  const scopeKey = enabled
    ? `${user.role}:${userId}`
    : null;

  return (
    <NotificationSession
      key={scopeKey || "guest"}
      enabled={enabled}
      scopeKey={scopeKey}
      clearSession={clearSession}
    >
      {children}
    </NotificationSession>
  );
}

function NotificationSession({
  children,
  enabled,
  scopeKey,
  clearSession,
}) {
  const [state, setState] = useState({
    ...INITIAL_STATE,
    loading: enabled,
  });

  const [online, setOnline] = useState(
    () => navigator.onLine
  );

  const [revision, setRevision] = useState(0);

  const [busyAction, setBusyAction] = useState(null);

  const activeRef = useRef(false);

  const refreshControllerRef = useRef(null);

  const mutationControllerRef = useRef(null);

  const mutationLockRef = useRef(false);

  const requestVersionRef = useRef(0);

  const channelRef = useRef(null);

  const hasLoadedRef = useRef(false);

  const refreshNotifications = useCallback(async () => {
    if (!enabled || !activeRef.current) {
      return false;
    }

    if (!navigator.onLine) {
      setState((previous) => ({
        ...previous,
        loading: false,
        refreshing: false,
        error: "You are currently offline.",
      }));

      return false;
    }

    refreshControllerRef.current?.abort();

    const controller = new AbortController();

    refreshControllerRef.current = controller;

    const requestVersion = ++requestVersionRef.current;

    const isCurrent = () =>
      activeRef.current &&
      !controller.signal.aborted &&
      requestVersion === requestVersionRef.current;

    setState((previous) => ({
      ...previous,
      loading: !hasLoadedRef.current,
      refreshing: hasLoadedRef.current,
      error: null,
    }));

    try {
      const [listResponse, countResponse] =
        await Promise.all([
          getNotifications(
            {
              page: 1,
              limit: 5,
              sort: "newest",
            },
            controller.signal
          ),

          getUnreadNotificationCount(
            controller.signal
          ),
        ]);

      if (!isCurrent()) {
        return false;
      }

      if (
        !Array.isArray(listResponse.notifications) ||
        !Number.isInteger(countResponse.unreadCount) ||
        countResponse.unreadCount < 0
      ) {
        throw new Error(
          "Invalid notification API response."
        );
      }

      hasLoadedRef.current = true;

      setState({
        recentNotifications:
          listResponse.notifications,

        unreadCount: countResponse.unreadCount,

        loading: false,
        refreshing: false,
        error: null,
        lastUpdatedAt: new Date(),
      });

      return true;
    } catch (error) {
      if (!isCurrent() || isCancelled(error)) {
        return false;
      }

      if (error?.response?.status === 401) {
        clearSession?.();
      }

      setState((previous) => ({
        ...previous,
        loading: false,
        refreshing: false,
        error: getNotificationError(error),
      }));

      return false;
    } finally {
      if (
        refreshControllerRef.current === controller
      ) {
        refreshControllerRef.current = null;
      }
    }
  }, [enabled, clearSession]);

  const invalidateNotifications = useCallback(() => {
    if (!activeRef.current) {
      return;
    }

    setRevision((previous) => previous + 1);

    void refreshNotifications();
  }, [refreshNotifications]);

  const broadcastChange = useCallback(() => {
    const message = {
      scopeKey,
      type: "notifications-changed",
      nonce: `${Date.now()}:${Math.random()}`,
    };

    if (channelRef.current) {
  try {
    channelRef.current.postMessage(message);
    return;
  } catch {
    // Fall back to localStorage synchronization.
  }
}

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(message)
      );
    } catch {
      // Polling remains available when storage is blocked.
    }
  }, [scopeKey]);

  useEffect(() => {
    activeRef.current = true;

    if (!enabled) {
      return () => {
        activeRef.current = false;
      };
    }

    function handleExternalChange(message) {
      if (
        message?.scopeKey === scopeKey &&
        message?.type === "notifications-changed"
      ) {
        invalidateNotifications();
      }
    }

    function handleStorage(event) {
      if (
        event.key !== STORAGE_KEY ||
        !event.newValue
      ) {
        return;
      }

      try {
        handleExternalChange(
          JSON.parse(event.newValue)
        );
      } catch {
        // Ignore invalid storage messages.
      }
    }

    if (typeof BroadcastChannel !== "undefined") {
      try {
        channelRef.current = new BroadcastChannel(
          CHANNEL_NAME
        );

        channelRef.current.onmessage = (event) => {
          handleExternalChange(event.data);
        };
      } catch {
        channelRef.current = null;
      }
    }

    window.addEventListener(
      "storage",
      handleStorage
    );

    function handleOnline() {
      setOnline(true);
      invalidateNotifications();
    }

    function handleOffline() {
      setOnline(false);

      refreshControllerRef.current?.abort();

      setState((previous) => ({
        ...previous,
        loading: false,
        refreshing: false,
        error: "You are currently offline.",
      }));
    }

    function handleVisibility() {
      if (
        document.visibilityState === "visible" &&
        navigator.onLine
      ) {
        invalidateNotifications();
      }
    }

    function handleFocus() {
      if (navigator.onLine) {
        invalidateNotifications();
      }
    }

    window.addEventListener("online", handleOnline);

    window.addEventListener("offline", handleOffline);

    window.addEventListener("focus", handleFocus);

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    const interval = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        navigator.onLine &&
        !refreshControllerRef.current &&
        !mutationLockRef.current
      ) {
        invalidateNotifications();
      }
    }, NOTIFICATION_POLL_INTERVAL);

    void refreshNotifications();

    return () => {
      activeRef.current = false;

      requestVersionRef.current++;

      refreshControllerRef.current?.abort();

      mutationControllerRef.current?.abort();

      refreshControllerRef.current = null;

      mutationControllerRef.current = null;

      mutationLockRef.current = false;

      clearInterval(interval);

      channelRef.current?.close();

      channelRef.current = null;

      window.removeEventListener(
        "storage",
        handleStorage
      );

      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );

      window.removeEventListener(
        "focus",
        handleFocus
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [
    enabled,
    scopeKey,
    refreshNotifications,
    invalidateNotifications,
  ]);

  const runMutation = useCallback(
    async (action, request, successMessage) => {
      if (
        !enabled ||
        !activeRef.current ||
        mutationLockRef.current
      ) {
        return false;
      }

      if (!navigator.onLine) {
        toast.error("You are currently offline.");
        return false;
      }

      mutationLockRef.current = true;

      const controller = new AbortController();

      mutationControllerRef.current = controller;

      refreshControllerRef.current?.abort();

      requestVersionRef.current++;

      setBusyAction(action);

      try {
        const response = await request(
          controller.signal
        );

        if (
          !activeRef.current ||
          controller.signal.aborted
        ) {
          return false;
        }

        if (response?.success === false) {
          throw new Error(
            response.message ||
              "Notification operation failed."
          );
        }

        invalidateNotifications();

        broadcastChange();

        if (successMessage) {
          toast.success(successMessage);
        }

        return true;
      } catch (error) {
        if (
          !activeRef.current ||
          isCancelled(error)
        ) {
          return false;
        }

        if (error?.response?.status === 401) {
          clearSession?.();
        } else {
          toast.error(getNotificationError(error));

          // The server may have committed a request
          // even when its response was lost.
          invalidateNotifications();

          broadcastChange();
        }

        return false;
      } finally {
        if (
          mutationControllerRef.current === controller
        ) {
          mutationControllerRef.current = null;

          mutationLockRef.current = false;

          if (activeRef.current) {
            setBusyAction(null);
          }
        }
      }
    },
    [
      enabled,
      clearSession,
      broadcastChange,
      invalidateNotifications,
    ]
  );

  const markAsRead = useCallback(
    (id) =>
      runMutation(
        `read:${id}`,
        (signal) =>
          markNotificationAsRead(id, signal)
      ),
    [runMutation]
  );

  const markAsUnread = useCallback(
    (id) =>
      runMutation(
        `unread:${id}`,
        (signal) =>
          markNotificationAsUnread(id, signal),
        "Marked as unread."
      ),
    [runMutation]
  );

  const markAllAsRead = useCallback(
    () =>
      runMutation(
        "read-all",
        markAllNotificationsAsRead,
        "All notifications marked as read."
      ),
    [runMutation]
  );

  const removeNotification = useCallback(
    (id) =>
      runMutation(
        `delete:${id}`,
        (signal) =>
          deleteNotification(id, signal),
        "Notification deleted."
      ),
    [runMutation]
  );

  const value = useMemo(
    () => ({
      ...state,

      enabled,
      scopeKey,
      online,
      revision,

      busyAction,
      isBusy: Boolean(busyAction),

      refreshNotifications,
      invalidateNotifications,

      markAsRead,
      markAsUnread,
      markAllAsRead,
      removeNotification,
    }),
    [
      state,
      enabled,
      scopeKey,
      online,
      revision,
      busyAction,
      refreshNotifications,
      invalidateNotifications,
      markAsRead,
      markAsUnread,
      markAllAsRead,
      removeNotification,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}