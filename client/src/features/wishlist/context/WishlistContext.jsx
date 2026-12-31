import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import toast from "react-hot-toast";

import useAuth from "../../auth/hooks/useAuth";
import useCart from "../../cart/hooks/useCart";

import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist as clearWishlistRequest,
} from "../services/wishlistApi";

export const WishlistContext =
  createContext(null);

const EMPTY_WISHLIST = {
  items: [],
  totalItems: 0,
  availableItems: 0,
  unavailableItems: 0,
  isEmpty: true,
  currency: "LKR",
};

const SYNC_INTERVAL = 15000;

const CHANNEL_NAME = "velora-wishlist-sync";

const STORAGE_KEY = "velora-wishlist-event";

function extractWishlist(response) {
  if (
    !response?.success ||
    !Array.isArray(response?.wishlist?.items)
  ) {
    throw new Error(
      "Invalid wishlist response."
    );
  }

  return response.wishlist;
}

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    fallback
  );
}

export function WishlistProvider({ children }) {
  const {
    user,
    loading: authLoading,
    clearSession,
  } = useAuth();

  const {
    addToCart,
    isBusy: cartBusy,
  } = useCart();

  const customerId =
    user?.role === "customer"
      ? String(user.id || user._id)
      : null;

  const [wishlist, setWishlist] =
    useState(EMPTY_WISHLIST);

  const [owner, setOwner] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  const [syncing, setSyncing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [busyAction, setBusyAction] =
    useState(null);

  const [online, setOnline] =
    useState(() => navigator.onLine);

  const wishlistRef =
    useRef(EMPTY_WISHLIST);

  const ownerRef = useRef(null);

  const generationRef = useRef(0);

  const requestRef = useRef(null);

  const operationRef = useRef(null);

  const channelRef = useRef(null);

  const pendingSyncRef = useRef(false);

  // APPLY SERVER RESPONSE

  const applyWishlist = useCallback(
    (nextWishlist) => {
      wishlistRef.current = nextWishlist;

      setWishlist(nextWishlist);

      setOwner(customerId);

      setError("");
    },
    [customerId]
  );

  // HANDLE EXPIRED SESSION

  const handleSessionExpired = useCallback(() => {
    wishlistRef.current = EMPTY_WISHLIST;

    setWishlist(EMPTY_WISHLIST);

    setOwner(null);

    clearSession?.();

    toast.error(
      "Your session has expired. Please sign in again."
    );
  }, [clearSession]);

  // REFRESH WISHLIST

  const refreshWishlist = useCallback(
    async ({ silent = false } = {}) => {
      if (
        !customerId ||
        ownerRef.current !== customerId
      ) {
        return false;
      }

      if (operationRef.current) {
        pendingSyncRef.current = true;

        return false;
      }

      requestRef.current?.abort();

      const controller =
        new AbortController();

      requestRef.current = controller;

      const generation =
        generationRef.current;

      if (silent) {
        setSyncing(true);
      } else {
        setLoading(true);
      }

      try {
        const response = await getWishlist(
          controller.signal
        );

        if (
          controller.signal.aborted ||
          generation !== generationRef.current
        ) {
          return false;
        }

        applyWishlist(
          extractWishlist(response)
        );

        return true;
      } catch (error) {
        if (
          controller.signal.aborted ||
          generation !== generationRef.current
        ) {
          return false;
        }

        if (error.response?.status === 401) {
          handleSessionExpired();
        } else {
          setError(
            getErrorMessage(
              error,
              "Unable to load your wishlist."
            )
          );
        }

        return false;
      } finally {
        if (
          requestRef.current === controller
        ) {
          requestRef.current = null;

          setLoading(false);

          setSyncing(false);
        }
      }
    },

    [
      customerId,
      applyWishlist,
      handleSessionExpired,
    ]
  );

  // RESET WISHLIST WHEN ACCOUNT CHANGES

  useEffect(() => {
    generationRef.current += 1;

    ownerRef.current = customerId;

    requestRef.current?.abort();

    requestRef.current = null;

    operationRef.current = null;

    pendingSyncRef.current = false;

    wishlistRef.current = EMPTY_WISHLIST;

    setWishlist(EMPTY_WISHLIST);

    setOwner(null);

    setError("");

    setBusyAction(null);

    setLoading(false);

    setSyncing(false);

    if (!authLoading && customerId) {
      refreshWishlist();
    }

    return () => {
      generationRef.current += 1;

      ownerRef.current = null;

      requestRef.current?.abort();

      requestRef.current = null;

      operationRef.current = null;
    };
  }, [
    customerId,
    authLoading,
    refreshWishlist,
  ]);

  // BROADCAST WISHLIST CHANGES

  const broadcastChange = useCallback(() => {
    if (!customerId) {
      return;
    }

    const message = {
      type: "WISHLIST_UPDATED",

      customerId,

      timestamp: Date.now(),
    };

    if (channelRef.current) {
      try {
        channelRef.current.postMessage(
          message
        );

        return;
      } catch {
        // Use storage fallback.
      }
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,

        JSON.stringify(message)
      );
    } catch {
      // Polling remains available.
    }
  }, [customerId]);

  // CROSS-TAB SYNCHRONIZATION

  useEffect(() => {
    if (!customerId) {
      return;
    }

    function handleMessage(message) {
      if (
        message?.type === "WISHLIST_UPDATED" &&
        message.customerId === customerId
      ) {
        refreshWishlist({
          silent: true,
        });
      }
    }

    let channel = null;

    if ("BroadcastChannel" in window) {
      try {
        channel = new BroadcastChannel(
          CHANNEL_NAME
        );

        channelRef.current = channel;

        channel.onmessage = (event) => {
          handleMessage(event.data);
        };
      } catch {
        channelRef.current = null;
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
        handleMessage(
          JSON.parse(event.newValue)
        );
      } catch {
        // Ignore malformed events.
      }
    }

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      channel?.close();

      channelRef.current = null;

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, [
    customerId,
    refreshWishlist,
  ]);

  // LIVE PRICE AND STOCK SYNCHRONIZATION

  useEffect(() => {
    if (!customerId || authLoading) {
      return;
    }

    function synchronize() {
      if (
        document.visibilityState !== "visible" ||
        !navigator.onLine ||
        requestRef.current
      ) {
        return;
      }

      refreshWishlist({
        silent: true,
      });
    }

    const interval = window.setInterval(
      synchronize,
      SYNC_INTERVAL
    );

    window.addEventListener(
      "focus",
      synchronize
    );

    document.addEventListener(
      "visibilitychange",
      synchronize
    );

    return () => {
      window.clearInterval(interval);

      window.removeEventListener(
        "focus",
        synchronize
      );

      document.removeEventListener(
        "visibilitychange",
        synchronize
      );
    };
  }, [
    customerId,
    authLoading,
    refreshWishlist,
  ]);

  // NETWORK STATUS

  useEffect(() => {
    function handleOffline() {
      setOnline(false);
    }

    function handleOnline() {
      setOnline(true);

      refreshWishlist({
        silent: true,
      });
    }

    window.addEventListener(
      "offline",
      handleOffline
    );

    window.addEventListener(
      "online",
      handleOnline
    );

    return () => {
      window.removeEventListener(
        "offline",
        handleOffline
      );

      window.removeEventListener(
        "online",
        handleOnline
      );
    };
  }, [refreshWishlist]);

  // CENTRAL MUTATION HANDLER

  const performAction = useCallback(
    async (
      action,
      productId,
      request,
      successMessage
    ) => {
      if (
        !customerId ||
        authLoading ||
        ownerRef.current !== customerId
      ) {
        toast.error(
          "Please sign in as a customer."
        );

        return false;
      }

      if (operationRef.current) {
        return false;
      }

      if (!navigator.onLine) {
        toast.error(
          "You are offline. Please reconnect."
        );

        return false;
      }

      const operation = {
        action,
        productId,
      };

      const generation =
        generationRef.current;

      operationRef.current = operation;

      requestRef.current?.abort();

      requestRef.current = null;

      setLoading(false);

      setSyncing(false);

      setBusyAction(operation);

      let shouldRefresh = false;

      const isCurrent = () =>
        generation === generationRef.current &&
        operationRef.current === operation;

      try {
        const response = await request(
          isCurrent
        );

        if (!isCurrent()) {
          return false;
        }

        if (!response) {
          return false;
        }

        applyWishlist(
          extractWishlist(response)
        );

        broadcastChange();

        toast.success(
          successMessage ||
          response.message ||
          "Wishlist updated."
        );

        return true;
      } catch (error) {
        if (!isCurrent()) {
          return false;
        }

        if (error.response?.status === 401) {
          handleSessionExpired();

          return false;
        }

        shouldRefresh = true;

        toast.error(
          getErrorMessage(
            error,
            "Wishlist update could not be confirmed. Refresh and try again."
          )
        );

        return false;
      } finally {
        if (isCurrent()) {
          operationRef.current = null;

          setBusyAction(null);

          if (
            shouldRefresh ||
            pendingSyncRef.current
          ) {
            pendingSyncRef.current = false;

            await refreshWishlist({
              silent: true,
            });
          }
        }
      }
    },

    [
      customerId,
      authLoading,
      applyWishlist,
      broadcastChange,
      handleSessionExpired,
      refreshWishlist,
    ]
  );

  // ADD PRODUCT

  const addToWishlist = useCallback(
    (productId) =>
      performAction(
        "add",

        String(productId),

        () => addWishlistItem(productId),

        "Product added to wishlist."
      ),

    [performAction]
  );

  // REMOVE PRODUCT

  const removeFromWishlist = useCallback(
    (productId) =>
      performAction(
        "remove",

        String(productId),

        () => removeWishlistItem(productId),

        "Product removed from wishlist."
      ),

    [performAction]
  );

  // TOGGLE PRODUCT

  const toggleWishlist = useCallback(
    (productId) => {
      const exists =
        wishlistRef.current.items.some(
          (item) =>
            String(item.productId) ===
            String(productId)
        );

      return exists
        ? removeFromWishlist(productId)
        : addToWishlist(productId);
    },

    [
      addToWishlist,
      removeFromWishlist,
    ]
  );

  // CLEAR WISHLIST

  const clearWishlist = useCallback(
    () =>
      performAction(
        "clear",

        null,

        clearWishlistRequest,

        "Wishlist cleared successfully."
      ),

    [performAction]
  );

  // MOVE PRODUCT TO SHOPPING CART

  const moveToCart = useCallback(
    async (productId) => {
      const item =
        wishlistRef.current.items.find(
          (item) =>
            String(item.productId) ===
            String(productId)
        );

      if (!item || !item.isAvailable) {
        toast.error(
          "This product is currently unavailable."
        );

        refreshWishlist({
          silent: true,
        });

        return false;
      }

      if (cartBusy) {
        toast.error(
          "Please wait for your cart update."
        );

        return false;
      }

      return performAction(
        "move",

        String(productId),

        async (isCurrent) => {
          // ADD ONE UNIT TO CART FIRST

          const added = await addToCart(
            productId,
            1
          );

          if (!added || !isCurrent()) {
            pendingSyncRef.current = true;

            return null;
          }

          // REMOVE ONLY AFTER CART SUCCESS

          try {
            return await removeWishlistItem(
              productId
            );
          } catch {
            pendingSyncRef.current = true;

            if (isCurrent()) {
              toast.error(
                "Product added to cart, but wishlist removal could not be confirmed. Check your cart before trying again."
              );
            }

            return null;
          }
        },

        "Product moved to shopping cart."
      );
    },

    [
      cartBusy,
      addToCart,
      performAction,
      refreshWishlist,
    ]
  );

  // PREVENT PREVIOUS ACCOUNT DATA EXPOSURE

  const visibleWishlist =
    customerId &&
    owner === customerId
      ? wishlist
      : EMPTY_WISHLIST;

  const isWishlisted = useCallback(
    (productId) =>
      visibleWishlist.items.some(
        (item) =>
          String(item.productId) ===
          String(productId)
      ),

    [visibleWishlist.items]
  );

  const isLoading =
    authLoading ||
    loading ||
    Boolean(
      customerId &&
      owner !== customerId &&
      !error
    );

  const value = {
    wishlist: visibleWishlist,

    items: visibleWishlist.items,

    totalItems: visibleWishlist.totalItems,

    availableItems:
      visibleWishlist.availableItems,

    unavailableItems:
      visibleWishlist.unavailableItems,

    isEmpty: visibleWishlist.isEmpty,

    loading: isLoading,

    syncing,

    online,

    error,

    busyAction,

    isBusy: Boolean(busyAction),

    cartBusy,

    refreshWishlist,

    addToWishlist,

    removeFromWishlist,

    toggleWishlist,

    clearWishlist,

    moveToCart,

    isWishlisted,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}