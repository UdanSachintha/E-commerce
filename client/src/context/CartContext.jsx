import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import toast from "react-hot-toast";

import useAuth from "../hooks/useAuth";

import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart as clearCartRequest,
} from "../services/cartApi";

export const CartContext = createContext(null);

const MAX_ITEM_QUANTITY = 99;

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

function getErrorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    fallback
  );
}

function extractCart(response) {
  if (
    !response?.success ||
    !Array.isArray(response.cart?.items)
  ) {
    throw new Error("Invalid cart response.");
  }

  return response.cart;
}

export function CartProvider({ children }) {
  const {
    user,
    loading: authLoading,
  } = useAuth();

  const customerId =
    user?.role === "customer"
      ? user.id || user._id
      : null;

  const [cart, setCart] = useState(EMPTY_CART);

  const [cartOwner, setCartOwner] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [busyAction, setBusyAction] = useState(null);

  const operationRef = useRef(null);

  const requestRef = useRef(null);

  const generationRef = useRef(0);

  const customerRef = useRef(null);

  // LOAD CART FROM BACKEND

  const refreshCart = useCallback(async () => {
    if (!customerId) {
      return false;
    }

    if (operationRef.current) {
      return false;
    }

    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    const generation = generationRef.current;

    setLoading(true);

    setError("");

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

      setCart(extractCart(response));

      setCartOwner(customerId);

      return true;
    } catch (error) {
      if (
        controller.signal.aborted ||
        generation !== generationRef.current
      ) {
        return false;
      }

      setError(
        getErrorMessage(
          error,
          "Unable to load your shopping cart."
        )
      );

      return false;
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;

        setLoading(false);
      }
    }
  }, [customerId]);

  // RESET CART WHEN AUTHENTICATED USER CHANGES

  useEffect(() => {
    generationRef.current += 1;

    customerRef.current = customerId;

    requestRef.current?.abort();

    requestRef.current = null;

    operationRef.current = null;

    setCart(EMPTY_CART);

    setCartOwner(null);

    setError("");

    setBusyAction(null);

    setLoading(false);

    if (!authLoading && customerId) {
      refreshCart();
    }

    return () => {
      generationRef.current += 1;

      customerRef.current = null;

      requestRef.current?.abort();

      requestRef.current = null;

      operationRef.current = null;
    };
  }, [
    customerId,
    authLoading,
    refreshCart,
  ]);

  // REFRESH CART WHEN CUSTOMER RETURNS TO TAB

  useEffect(() => {
    if (!customerId || authLoading) {
      return;
    }

    function handleFocus() {
      if (
        !operationRef.current &&
        !requestRef.current
      ) {
        refreshCart();
      }
    }

    window.addEventListener(
      "focus",
      handleFocus
    );

    return () => {
      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, [
    customerId,
    authLoading,
    refreshCart,
  ]);

  // CENTRAL CART MUTATION HANDLER

  const performAction = useCallback(
    async (
      action,
      productId,
      request,
      successMessage
    ) => {
      if (
        authLoading ||
        !customerId ||
        customerRef.current !== customerId
      ) {
        toast.error(
          "Please sign in as a customer."
        );

        return false;
      }

      if (operationRef.current) {
        return false;
      }

      const operation = {
        action,
        productId,
      };

      const generation = generationRef.current;

      operationRef.current = operation;

      // Prevent an older GET response from
      // overwriting a newer mutation response.

      requestRef.current?.abort();

      requestRef.current = null;

      setLoading(false);

      setBusyAction(operation);

      setError("");

      let shouldRefresh = false;

      try {
        const response = await request();

        if (
          generation !== generationRef.current
        ) {
          return false;
        }

        setCart(extractCart(response));

        setCartOwner(customerId);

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

        const message = getErrorMessage(
          error,
          "Unable to update your shopping cart."
        );

        if (status === 401) {
          setCart(EMPTY_CART);

          setCartOwner(null);

          setError(
            "Your session has expired. Please sign in again."
          );

          toast.error(
            "Your session has expired. Please sign in again."
          );
        } else if (status === 403) {
          setCart(EMPTY_CART);

          setCartOwner(null);

          setError(
            "You do not have permission to access this cart."
          );

          toast.error(message);
        } else {
          shouldRefresh =
            !status ||
            status === 404 ||
            status === 409 ||
            status >= 500;

          if (!status || status >= 500) {
            toast.error(
              "The update could not be confirmed. Check your cart before trying again."
            );
          } else {
            toast.error(message);
          }
        }

        return false;
      } finally {
        if (
          generation === generationRef.current &&
          operationRef.current === operation
        ) {
          operationRef.current = null;

          setBusyAction(null);

          if (shouldRefresh) {
            await refreshCart();
          }
        }
      }
    },
    [
      customerId,
      authLoading,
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
          "Please select a valid product and quantity."
        );

        return false;
      }

      return performAction(
        "add",
        productId,
        () => addCartItem(productId, quantity),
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

      return performAction(
        "update",
        productId,
        () => updateCartItem(productId, quantity),
        "Cart quantity updated."
      );
    },
    [performAction]
  );

  // REMOVE PRODUCT

  const removeFromCart = useCallback(
    async (productId) => {
      return performAction(
        "remove",
        productId,
        () => removeCartItem(productId),
        "Product removed from cart."
      );
    },
    [performAction]
  );

  // CLEAR CART

  const clearCart = useCallback(async () => {
    return performAction(
      "clear",
      null,
      clearCartRequest,
      "Shopping cart cleared."
    );
  }, [performAction]);

  // Prevent displaying a previous customer's cart.

  const visibleCart =
    customerId &&
    cartOwner === customerId
      ? cart
      : EMPTY_CART;

  // FIND PRODUCT QUANTITY IN CART

  const getItemQuantity = useCallback(
    (productId) => {
      const item = visibleCart.items.find(
        (item) =>
          String(item.productId) ===
          String(productId)
      );

      return item?.quantity || 0;
    },
    [visibleCart.items]
  );

  // CHECK IF PRODUCT IS ALREADY IN CART

  const isInCart = useCallback(
    (productId) =>
      getItemQuantity(productId) > 0,
    [getItemQuantity]
  );

  const value = {
    cart: visibleCart,

    items: visibleCart.items,

    totalItems: visibleCart.totalItems,

    uniqueItems: visibleCart.uniqueItems,

    subtotal: visibleCart.subtotal,

    savings: visibleCart.savings,

    isEmpty: visibleCart.isEmpty,

    canCheckout: visibleCart.canCheckout,

    loading:
      authLoading ||
      loading ||
      Boolean(
        customerId &&
        cartOwner !== customerId &&
        !error &&
        !busyAction
      ),

    error,

    busyAction,

    isBusy: Boolean(busyAction),

    refreshCart,

    addToCart,

    updateQuantity,

    removeFromCart,

    clearCart,

    getItemQuantity,

    isInCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}