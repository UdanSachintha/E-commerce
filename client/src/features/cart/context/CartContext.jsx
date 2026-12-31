import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import toast from "react-hot-toast";

import useAuth from "../../auth/hooks/useAuth";

import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart as clearCartRequest,
  validateCartCheckout,
} from "../services/cartApi";

export const CartContext = createContext(null);

const MAX_ITEM_QUANTITY = 99;

const SYNC_INTERVAL = 15000;

const CHANNEL_NAME = "velora-cart-sync";

const STORAGE_EVENT_KEY =
  "velora-cart-sync-event";

const EMPTY_CART = {
  _id: null,
  items: [],
  totalItems: 0,
  uniqueItems: 0,
  availableItems: 0,
  unavailableItems: 0,
  originalSubtotal: 0,
  subtotal: 0,
  savings: 0,
  currency: "LKR",
  isEmpty: true,
  canCheckout: false,
  updatedAt: null,
};

function extractCart(response) {
  if (!Array.isArray(response?.cart?.items)) {
    throw new Error("Invalid cart response.");
  }

  return response.cart;
}

function createPriceMap(cart) {
  return new Map(
    cart.items
      .filter(
        (item) =>
          typeof item.effectivePrice === "number"
      )
      .map((item) => [
        String(item.productId),
        item.effectivePrice,
      ])
  );
}

function createExpectedItems(cart) {
  return cart.items.map((item) => ({
    productId: String(item.productId),

    quantity: item.quantity,

    effectivePrice: item.effectivePrice,
  }));
}

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    fallback
  );
}

export function CartProvider({ children }) {
  const {
    user,
    loading: authLoading,
    clearSession,
  } = useAuth();

  const customerId =
    user?.role === "customer"
      ? String(user.id || user._id)
      : null;

  const [cart, setCart] = useState(EMPTY_CART);

  const [cartOwner, setCartOwner] =
    useState(null);

  const [loading, setLoading] = useState(false);

  const [syncing, setSyncing] = useState(false);

  const [error, setError] = useState("");

  const [busyAction, setBusyAction] =
    useState(null);

  const [priceChanges, setPriceChanges] =
    useState([]);

  const [reviewRequired, setReviewRequired] =
    useState(false);

  const [recoveryRequired, setRecoveryRequired] =
    useState(false);

  const [lastSyncedAt, setLastSyncedAt] =
    useState(null);

  const [online, setOnline] = useState(
    () => navigator.onLine
  );

  const cartRef = useRef(EMPTY_CART);

  const ownerRef = useRef(null);

  const generationRef = useRef(0);

  const operationRef = useRef(null);

  const requestRef = useRef(null);

  const channelRef = useRef(null);

  const acceptedPricesRef = useRef(new Map());

  const priceChangesRef = useRef([]);

  const reviewRef = useRef(false);

  const recoveryRef = useRef(false);

  const initializedRef = useRef(false);

  const pendingSyncRef = useRef(false);

  // SESSION EXPIRATION

  const handleSessionExpired = useCallback(() => {
    setCart(EMPTY_CART);

    cartRef.current = EMPTY_CART;

    setCartOwner(null);

    setError(
      "Your session has expired. Please sign in again."
    );

    clearSession?.();

    toast.error(
      "Your session has expired. Please sign in again."
    );
  }, [clearSession]);

  // APPLY CURRENT SERVER CART

  const applyCart = useCallback(
    (nextCart) => {
      const nextPrices = createPriceMap(nextCart);

      if (!initializedRef.current) {
        acceptedPricesRef.current = nextPrices;

        initializedRef.current = true;
      }

      const changes = [];

      for (const item of nextCart.items) {
        const id = String(item.productId);

        const currentPrice =
          item.effectivePrice;

        if (typeof currentPrice !== "number") {
          continue;
        }

        if (!acceptedPricesRef.current.has(id)) {
          acceptedPricesRef.current.set(
            id,
            currentPrice
          );

          continue;
        }

        const previousPrice =
          acceptedPricesRef.current.get(id);

        if (previousPrice !== currentPrice) {
          changes.push({
            productId: id,

            name: item.name,

            previousPrice,

            currentPrice,

            difference:
              currentPrice - previousPrice,
          });
        }
      }

      for (const id of acceptedPricesRef.current.keys()) {
        if (!nextPrices.has(id)) {
          acceptedPricesRef.current.delete(id);
        }
      }

      priceChangesRef.current = changes;

      setPriceChanges(changes);

      cartRef.current = nextCart;

      setCart(nextCart);

      setCartOwner(customerId);

      setLastSyncedAt(
        new Date().toISOString()
      );
    },
    [customerId]
  );

  // NOTIFY OTHER TABS

  const broadcastCartChange = useCallback(() => {
    if (!customerId) {
      return;
    }

    const message = {
      type: "CART_UPDATED",

      customerId,

      timestamp: Date.now(),
    };

    if (channelRef.current) {
      channelRef.current.postMessage(message);
    } else {
      try {
        localStorage.setItem(
          STORAGE_EVENT_KEY,

          JSON.stringify(message)
        );
      } catch {
        // Polling remains available.
      }
    }
  }, [customerId]);

  // REFRESH CART

  const refreshCart = useCallback(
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

      const controller = new AbortController();

      const generation = generationRef.current;

      requestRef.current = controller;

      if (silent) {
        setSyncing(true);
      } else {
        setLoading(true);
      }

      try {
        const response = await getCart(
          controller.signal
        );

        if (
          controller.signal.aborted ||
          generation !== generationRef.current
        ) {
          return false;
        }

        applyCart(extractCart(response));

        setError("");

        recoveryRef.current = false;

        setRecoveryRequired(false);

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
              "Unable to synchronize your shopping cart."
            )
          );
        }

        return false;
      } finally {
        if (requestRef.current === controller) {
          requestRef.current = null;

          setLoading(false);

          setSyncing(false);
        }
      }
    },
    [
      customerId,
      applyCart,
      handleSessionExpired,
    ]
  );

  // RESET ON AUTHENTICATION CHANGE

  useEffect(() => {
    generationRef.current += 1;

    ownerRef.current = customerId;

    requestRef.current?.abort();

    requestRef.current = null;

    operationRef.current = null;

    pendingSyncRef.current = false;

    initializedRef.current = false;

    acceptedPricesRef.current = new Map();

    priceChangesRef.current = [];

    reviewRef.current = false;

    recoveryRef.current = false;

    cartRef.current = EMPTY_CART;

    setCart(EMPTY_CART);

    setCartOwner(null);

    setPriceChanges([]);

    setReviewRequired(false);

    setRecoveryRequired(false);

    setLastSyncedAt(null);

    setError("");

    setBusyAction(null);

    setLoading(false);

    setSyncing(false);

    if (!authLoading && customerId) {
      refreshCart();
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
    refreshCart,
  ]);

  // LIVE STOCK AND PRICE POLLING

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

      refreshCart({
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
    refreshCart,
  ]);

  // ONLINE AND OFFLINE RECOVERY

  useEffect(() => {
    function handleOffline() {
      setOnline(false);
    }

    function handleOnline() {
      setOnline(true);

      if (customerId) {
        refreshCart({
          silent: true,
        });
      }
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
  }, [customerId, refreshCart]);

  // CROSS-TAB SYNCHRONIZATION

  useEffect(() => {
    if (!customerId) {
      return;
    }

    function handleMessage(message) {
      if (
        message?.type !== "CART_UPDATED" ||
        message.customerId !== customerId
      ) {
        return;
      }

      refreshCart({
        silent: true,
      });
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
        event.key !== STORAGE_EVENT_KEY ||
        !event.newValue
      ) {
        return;
      }

      try {
        handleMessage(
          JSON.parse(event.newValue)
        );
      } catch {
        // Ignore invalid storage messages.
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
  }, [customerId, refreshCart]);

  // ACCEPT UPDATED PRICES AND CART CONTENT

  const acceptCartChanges = useCallback(() => {
    acceptedPricesRef.current =
      createPriceMap(cartRef.current);

    priceChangesRef.current = [];

    reviewRef.current = false;

    setPriceChanges([]);

    setReviewRequired(false);
  }, []);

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

      if (
        operationRef.current ||
        recoveryRef.current
      ) {
        return false;
      }

      if (!navigator.onLine) {
        toast.error(
          "You are offline. Reconnect to update your cart."
        );

        return false;
      }

      const operation = {
        action,
        productId,
      };

      const generation = generationRef.current;

      operationRef.current = operation;

      requestRef.current?.abort();

      requestRef.current = null;

      setLoading(false);

      setSyncing(false);

      setBusyAction(operation);

      let shouldRefresh = false;

      try {
        const response = await request();

        if (
          generation !== generationRef.current
        ) {
          return false;
        }

        if (!response.success) {
          throw new Error(
            "Cart update could not be confirmed."
          );
        }

        applyCart(extractCart(response));

        setError("");

        broadcastCartChange();

        toast.success(
          response.message || successMessage
        );

        return true;
      } catch (error) {
        if (
          generation !== generationRef.current
        ) {
          return false;
        }

        const status = error.response?.status;

        if (status === 401) {
          handleSessionExpired();

          return false;
        }

        if (
          !status ||
          status >= 500
        ) {
          recoveryRef.current = true;

          setRecoveryRequired(true);

          shouldRefresh = true;

          toast.error(
            "The update could not be confirmed. Review your cart before trying again."
          );
        } else {
          shouldRefresh =
            status === 404 ||
            status === 409;

          toast.error(
            getErrorMessage(
              error,
              "Unable to update your cart."
            )
          );
        }

        return false;
      } finally {
        if (
          generation === generationRef.current &&
          operationRef.current === operation
        ) {
          operationRef.current = null;

          setBusyAction(null);

          if (
            shouldRefresh ||
            pendingSyncRef.current
          ) {
            pendingSyncRef.current = false;

            await refreshCart({
              silent: true,
            });
          }
        }
      }
    },
    [
      customerId,
      authLoading,
      applyCart,
      broadcastCartChange,
      handleSessionExpired,
      refreshCart,
    ]
  );

  // ADD PRODUCT

  const addToCart = useCallback(
    async (productId, quantity = 1) => {
      if (
        !productId ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_ITEM_QUANTITY
      ) {
        toast.error(
          "Quantity must be between 1 and 99."
        );

        return false;
      }

      return performAction(
        "add",
        productId,

        () =>
          addCartItem(
            productId,
            quantity
          ),

        "Product added to cart."
      );
    },
    [performAction]
  );

  // UPDATE QUANTITY

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      if (
        !productId ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_ITEM_QUANTITY
      ) {
        toast.error(
          "Quantity must be between 1 and 99."
        );

        return false;
      }

      const item = cartRef.current.items.find(
        (item) =>
          String(item.productId) ===
          String(productId)
      );

      if (
        item &&
        Number.isInteger(item.maxQuantity) &&
        quantity > item.maxQuantity
      ) {
        toast.error(
          `Only ${item.maxQuantity} unit(s) are available.`
        );

        refreshCart({
          silent: true,
        });

        return false;
      }

      return performAction(
        "update",
        productId,

        () =>
          updateCartItem(
            productId,
            quantity
          ),

        "Cart quantity updated."
      );
    },
    [performAction, refreshCart]
  );

  // REMOVE PRODUCT

  const removeFromCart = useCallback(
    (productId) =>
      performAction(
        "remove",
        productId,

        () =>
          removeCartItem(productId),

        "Product removed from cart."
      ),

    [performAction]
  );

  // CLEAR CART

  const clearCart = useCallback(
    () =>
      performAction(
        "clear",
        null,

        clearCartRequest,

        "Shopping cart cleared."
      ),

    [performAction]
  );

  // VALIDATE BEFORE CHECKOUT

  const prepareCheckout = useCallback(
    async () => {
      if (
        !customerId ||
        ownerRef.current !== customerId ||
        operationRef.current ||
        recoveryRef.current ||
        !navigator.onLine
      ) {
        return null;
      }

      if (
        priceChangesRef.current.length > 0 ||
        reviewRef.current
      ) {
        toast.error(
          "Review and accept your cart changes first."
        );

        return null;
      }

      const expectedItems =
        createExpectedItems(
          cartRef.current
        );

      const operation = {
        action: "checkout",
        productId: null,
      };

      const generation = generationRef.current;

      operationRef.current = operation;

      requestRef.current?.abort();

      requestRef.current = null;

      setLoading(false);

      setSyncing(false);

      setBusyAction(operation);

      try {
        const response =
          await validateCartCheckout(
            expectedItems
          );

        if (
          generation !== generationRef.current
        ) {
          return null;
        }

        applyCart(extractCart(response));

        if (
          !response.success ||
          !response.checkout?.eligible ||
          !response.checkout?.token
        ) {
          throw new Error(
            "Checkout validation failed."
          );
        }

        if (
          priceChangesRef.current.length > 0
        ) {
          return null;
        }

        setError("");

        return response.checkout;
      } catch (error) {
        if (
          generation !== generationRef.current
        ) {
          return null;
        }

        const status = error.response?.status;

        const data = error.response?.data;

        if (status === 401) {
          handleSessionExpired();

          return null;
        }

        if (
          status === 409 &&
          Array.isArray(data?.cart?.items)
        ) {
          applyCart(data.cart);

          if (data.changes?.hasChanges) {
            reviewRef.current = true;

            setReviewRequired(true);
          }
        }

        toast.error(
          getErrorMessage(
            error,
            "Unable to validate checkout."
          )
        );

        return null;
      } finally {
        if (
          generation === generationRef.current &&
          operationRef.current === operation
        ) {
          operationRef.current = null;

          setBusyAction(null);

          if (pendingSyncRef.current) {
            pendingSyncRef.current = false;

            refreshCart({
              silent: true,
            });
          }
        }
      }
    },
    [
      customerId,
      applyCart,
      handleSessionExpired,
      refreshCart,
    ]
  );

  const visibleCart =
    customerId &&
    cartOwner === customerId
      ? cart
      : EMPTY_CART;

  const getItemQuantity = useCallback(
    (productId) =>
      visibleCart.items.find(
        (item) =>
          String(item.productId) ===
          String(productId)
      )?.quantity || 0,

    [visibleCart.items]
  );

  const isInCart = useCallback(
    (productId) =>
      getItemQuantity(productId) > 0,

    [getItemQuantity]
  );

  const isLoading =
    authLoading ||
    loading ||
    Boolean(
      customerId &&
      cartOwner !== customerId &&
      !error &&
      !busyAction
    );

  const canCheckout =
    visibleCart.canCheckout &&
    priceChanges.length === 0 &&
    !reviewRequired &&
    !recoveryRequired &&
    !error &&
    online &&
    !isLoading &&
    !busyAction;

  const value = {
    cart: visibleCart,

    items: visibleCart.items,

    totalItems: visibleCart.totalItems,

    uniqueItems: visibleCart.uniqueItems,

    subtotal: visibleCart.subtotal,

    savings: visibleCart.savings,

    isEmpty: visibleCart.isEmpty,

    canCheckout,

    loading: isLoading,

    syncing,

    online,

    error,

    busyAction,

    isBusy: Boolean(busyAction),

    priceChanges:
      cartOwner === customerId
        ? priceChanges
        : [],

    reviewRequired,

    recoveryRequired,

    lastSyncedAt,

    refreshCart,

    addToCart,

    updateQuantity,

    removeFromCart,

    clearCart,

    getItemQuantity,

    isInCart,

    acceptCartChanges,

    prepareCheckout,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}