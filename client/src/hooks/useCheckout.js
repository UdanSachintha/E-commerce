import {
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import { useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import useAuth from "./useAuth";
import useCart from "./useCart";

import {
  getAddresses,
  createAddress,
  updateAddress,
} from "../services/addressApi";

import {
  getPaymentMethods,
  createCheckoutPreview,
  verifyCheckout,
  placeOrder,
  getCheckoutError,
} from "../services/checkoutApi";

// ADDRESS IDENTIFIER

function getAddressId(address) {
  return String(
    address?._id || address?.id || ""
  );
}

// CHECKOUT RESPONSE NORMALIZATION

function normalizeCheckout(response) {
  const checkout = response.checkout || response;

  return {
    ...checkout,

    checkoutToken:
      checkout.checkoutToken ||
      response.checkoutToken,

    idempotencyKey:
      checkout.idempotencyKey ||
      response.idempotencyKey,

    expiresAt:
      checkout.expiresAt ||
      response.expiresAt ||
      checkout.checkoutExpiresAt ||
      response.checkoutExpiresAt,
  };
}

// CHECKOUT EXPIRATION

function getExpiryTime(checkout) {
  if (!checkout?.expiresAt) {
    return 0;
  }

  const value = checkout.expiresAt;

  if (typeof value === "number") {
    return value < 1e12
      ? value * 1000
      : value;
  }

  return new Date(value).getTime() || 0;
}

// GET REMAINING SECONDS

function getRemainingSeconds(checkout) {
  return Math.max(
    0,
    Math.ceil(
      (getExpiryTime(checkout) - Date.now()) /
        1000
    )
  );
}

// COMPARE CHECKOUT VALUES

function checkoutSignature(checkout) {
  if (!checkout) return "";

  return JSON.stringify({
    items: (checkout.items || [])
      .map((item) => ({
        productId: String(
          item.productId || item.product
        ),

        quantity: item.quantity,

        price: item.price,

        unitPrice: item.unitPrice,

        subtotal: item.subtotal,
      }))
      .sort((a, b) =>
        a.productId.localeCompare(b.productId)
      ),

    deliveryAddress: checkout.deliveryAddress,

    shipping: {
      charge:
        checkout.shipping?.deliveryCharge ??
        checkout.shipping?.shippingCharge ??
        checkout.totals?.shippingCharge,

      method: checkout.shipping?.method,
    },

    totals: checkout.totals,

    paymentMethod: checkout.payment?.method,
  });
}

// SESSION STORAGE

function readPendingRequest(key) {
  try {
    const value = sessionStorage.getItem(key);

    if (!value) return null;

    const parsed = JSON.parse(value);

    if (
      typeof parsed.checkoutToken !== "string" ||
      typeof parsed.idempotencyKey !== "string"
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function savePendingRequest(key, request) {
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify(request)
    );

    return true;
  } catch {
    return false;
  }
}

function removePendingRequest(key) {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Storage may be unavailable.
  }
}

// MAIN CHECKOUT HOOK

export default function useCheckout() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const {
    refreshCart,
  } = useCart();

  const customerId = String(
    user?.id || user?._id || ""
  );

  const storageKey =
    `velora-pending-order:${customerId}`;

  // ADDRESS STATE

  const [addresses, setAddresses] =
    useState([]);

  const [
    selectedAddressId,
    setSelectedAddressId,
  ] = useState("");

  const [
    addressesLoading,
    setAddressesLoading,
  ] = useState(true);

  const [
    addressError,
    setAddressError,
  ] = useState("");

  const [
    addressSaving,
    setAddressSaving,
  ] = useState(false);

  // PAYMENT STATE

  const [
    paymentMethods,
    setPaymentMethods,
  ] = useState([]);

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState("cod");

  const [
    paymentError,
    setPaymentError,
  ] = useState("");

  const [
    paymentLoading,
    setPaymentLoading,
  ] = useState(true);

  // CHECKOUT STATE

  const [checkout, setCheckout] =
    useState(null);

  const [previewLoading, setPreviewLoading] =
    useState(false);

  const [error, setError] =
    useState(null);

  const [remainingSeconds, setRemainingSeconds] =
    useState(0);

  const [reviewRequired, setReviewRequired] =
    useState(false);

  const [previousCheckout, setPreviousCheckout] =
    useState(null);

  const [changes, setChanges] =
    useState([]);

  const [acceptedTerms, setAcceptedTerms] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [pendingRequest, setPendingRequest] =
    useState(null);

  const [online, setOnline] =
    useState(navigator.onLine);

  // REFS

  const checkoutRef = useRef(null);

  const submitLock = useRef(false);

  const previewController = useRef(null);

  const previewSequence = useRef(0);

  const mountedRef = useRef(false);

  const pendingRef = useRef(null);

  const addressLock = useRef(false);

  const activeCustomer = useRef(customerId);

  activeCustomer.current = customerId;

  // COMPONENT LIFECYCLE

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      previewSequence.current += 1;

      previewController.current?.abort();
    };
  }, []);

  // RESTORE UNCERTAIN ORDER REQUEST

  useEffect(() => {
    if (!customerId) return;

    const stored =
      readPendingRequest(storageKey);

    pendingRef.current = stored;

    setPendingRequest(stored);
  }, [customerId, storageKey]);

  // ONLINE / OFFLINE

  useEffect(() => {
    const handleOnline = () =>
      setOnline(true);

    const handleOffline = () =>
      setOnline(false);

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );
    };
  }, []);

  // UPDATE CHECKOUT STATE

  const applyCheckout = useCallback(
    (nextCheckout) => {
      checkoutRef.current = nextCheckout;

      setCheckout(nextCheckout);

      setRemainingSeconds(
        getRemainingSeconds(nextCheckout)
      );
    },
    []
  );

  // LOAD ADDRESSES

  const loadAddresses = useCallback(
    async (signal, preferredId = "") => {
      setAddressesLoading(true);

      setAddressError("");

      try {
        const response =
          await getAddresses(signal);

        if (signal?.aborted) return [];

        const list =
          response.addresses ||
          response.data?.addresses ||
          [];

        setAddresses(list);

        setSelectedAddressId((current) => {
          if (
            preferredId &&
            list.some(
              (address) =>
                getAddressId(address) ===
                preferredId
            )
          ) {
            return preferredId;
          }

          if (
            current &&
            list.some(
              (address) =>
                getAddressId(address) === current
            )
          ) {
            return current;
          }

          const defaultAddress =
            list.find(
              (address) => address.isDefault
            );

          return getAddressId(
            defaultAddress || list[0]
          );
        });

        return list;
      } catch (requestError) {
        if (signal?.aborted) return [];

        setAddressError(
          getCheckoutError(requestError).message
        );

        throw requestError;
      } finally {
        if (!signal?.aborted) {
          setAddressesLoading(false);
        }
      }
    },
    []
  );

  // LOAD PAYMENT METHODS

  const loadPaymentMethods = useCallback(
    async (signal) => {
      setPaymentLoading(true);

      setPaymentError("");

      try {
        const response =
          await getPaymentMethods(signal);

        if (signal?.aborted) return;

        setPaymentMethods(
          response.paymentMethods ||
          response.methods ||
          []
        );
      } catch (requestError) {
        if (signal?.aborted) return;

        setPaymentError(
          getCheckoutError(requestError).message
        );
      } finally {
        if (!signal?.aborted) {
          setPaymentLoading(false);
        }
      }
    },
    []
  );

  // INITIAL DATA LOADING

  useEffect(() => {
    if (!customerId) return;

    const controller = new AbortController();

    loadAddresses(controller.signal)
      .catch(() => {});

    loadPaymentMethods(controller.signal);

    return () => controller.abort();
  }, [
    customerId,
    loadAddresses,
    loadPaymentMethods,
  ]);

  // CREATE CHECKOUT PREVIEW

  const loadPreview = useCallback(
    async ({
      addressId = selectedAddressId,

      method = paymentMethod,

      compare = true,
    } = {}) => {
      if (
        !addressId ||
        !method ||
        pendingRef.current ||
        submitLock.current
      ) {
        return null;
      }

      previewController.current?.abort();

      const controller = new AbortController();

      previewController.current = controller;

      const sequence =
        ++previewSequence.current;

      const oldCheckout =
        checkoutRef.current;

      setPreviewLoading(true);

      setError(null);

      setAcceptedTerms(false);

      try {
        const response =
          await createCheckoutPreview(
            {
              addressId,

              paymentMethod: method,
            },

            controller.signal
          );

        if (
          controller.signal.aborted ||
          sequence !== previewSequence.current
        ) {
          return null;
        }

        const nextCheckout =
          normalizeCheckout(response);

        if (
          compare &&
          oldCheckout &&
          checkoutSignature(oldCheckout) !==
            checkoutSignature(nextCheckout)
        ) {
          setPreviousCheckout(oldCheckout);

          setReviewRequired(true);
        }

        applyCheckout(nextCheckout);

        return nextCheckout;
      } catch (requestError) {
        if (
          controller.signal.aborted ||
          sequence !== previewSequence.current
        ) {
          return null;
        }

        setError(
          getCheckoutError(requestError)
        );

        return null;
      } finally {
        if (
          !controller.signal.aborted &&
          sequence === previewSequence.current
        ) {
          setPreviewLoading(false);
        }
      }
    },
    [
      selectedAddressId,
      paymentMethod,
      applyCheckout,
    ]
  );

  // AUTOMATIC PREVIEW

  useEffect(() => {
    if (
      selectedAddressId &&
      !addressesLoading &&
      !paymentLoading &&
      !paymentError &&
      !pendingRequest &&
      online
    ) {
      loadPreview();
    }
  }, [
    selectedAddressId,
    paymentMethod,
    addressesLoading,
    paymentLoading,
    paymentError,
    pendingRequest,
    online,
    loadPreview,
  ]);

  // EXPIRATION COUNTDOWN

  useEffect(() => {
    if (!checkout) return;

    const updateCountdown = () => {
      setRemainingSeconds(
        getRemainingSeconds(checkout)
      );
    };

    updateCountdown();

    const interval = setInterval(
      updateCountdown,
      1000
    );

    return () => clearInterval(interval);
  }, [checkout]);

  // CHANGE DELIVERY ADDRESS

  function selectAddress(addressId) {
    if (
      submitLock.current ||
      pendingRef.current ||
      addressLock.current
    ) {
      return;
    }

    previewController.current?.abort();

    previewSequence.current += 1;

    setSelectedAddressId(addressId);

    setAcceptedTerms(false);
  }

  // CHANGE PAYMENT METHOD

  function selectPaymentMethod(method) {
    if (
      submitLock.current ||
      pendingRef.current
    ) {
      return;
    }

    setPaymentMethod(method);

    setAcceptedTerms(false);
  }

  // ADD OR EDIT ADDRESS

  async function saveAddress(data, addressId) {
    if (
      addressLock.current ||
      submitLock.current ||
      pendingRef.current
    ) {
      return false;
    }

    addressLock.current = true;

    setAddressSaving(true);

    try {
      const response = addressId
        ? await updateAddress(addressId, data)
        : await createAddress(data);

      const savedId =
        getAddressId(response.address) ||
        addressId ||
        "";

      try {
        await loadAddresses(
          undefined,
          savedId
        );
      } catch {
        toast.error(
          "Address saved, but the address list could not be refreshed."
        );

        return true;
      }

      setAcceptedTerms(false);

      toast.success(
        addressId
          ? "Delivery address updated."
          : "Delivery address added."
      );

      return true;
    } catch (requestError) {
      toast.error(
        getCheckoutError(requestError).message
      );

      return false;
    } finally {
      addressLock.current = false;

      setAddressSaving(false);
    }
  }

  // ACCEPT UPDATED CHECKOUT

  function acceptChanges() {
    setReviewRequired(false);

    setPreviousCheckout(null);

    setChanges([]);

    setAcceptedTerms(false);
  }

  // HANDLE CHANGED CHECKOUT

  function handleCheckoutChanged(
    checkoutError,
    originalCheckout
  ) {
    setPreviousCheckout(originalCheckout);

    setReviewRequired(true);

    setAcceptedTerms(false);

    setChanges(checkoutError.changes || []);

    if (checkoutError.updatedCheckout) {
      applyCheckout(
        normalizeCheckout(
          checkoutError.updatedCheckout
        )
      );
    }

    setError(checkoutError);
  }

  // CLEAR PENDING REQUEST

  function clearPendingRequest() {
    pendingRef.current = null;

    setPendingRequest(null);

    removePendingRequest(storageKey);
  }

  // COMPLETE SUCCESSFUL ORDER

  async function completeOrder(
    order,
    originalCustomer
  ) {
    removePendingRequest(storageKey);

    pendingRef.current = null;

    if (
      !mountedRef.current ||
      activeCustomer.current !== originalCustomer
    ) {
      return;
    }

    setPendingRequest(null);

    // Refresh from database.
    // Never clear the cart using a second mutation.

    try {
      if (typeof refreshCart === "function") {
        await refreshCart();
      }
    } catch {
      toast.error(
        "Order placed. Your cart will refresh when you return to it."
      );
    }

    if (
      !mountedRef.current ||
      activeCustomer.current !== originalCustomer
    ) {
      return;
    }

    toast.success(
      "Your order has been placed successfully!"
    );

    navigate(
      `/order-confirmation/${order._id || order.id}`,

      {
        replace: true,

        state: {
          order,
        },
      }
    );
  }

  // EXECUTE PLACEMENT REQUEST

  async function sendPlacement(request) {
    const originalCustomer = customerId;

    try {
      const response =
        await placeOrder(request);

      if (
        !response.success ||
        !response.order
      ) {
        throw new Error(
          "Unexpected order placement response."
        );
      }

      await completeOrder(
        response.order,
        originalCustomer
      );

      return true;
    } catch (requestError) {
      const checkoutError =
        getCheckoutError(requestError);

      if (
        !mountedRef.current ||
        activeCustomer.current !== originalCustomer
      ) {
        return false;
      }

      setError(checkoutError);

      // Keep the original token and key whenever
      // the outcome may be uncertain.

      const safeToRelease = [
        "CHECKOUT_CHANGED",
        "CHECKOUT_EXPIRED",
        "INSUFFICIENT_STOCK",
        "CART_CHANGED",
        "CART_EMPTY",
        "CHECKOUT_NOT_AVAILABLE",
        "PAYMENT_METHOD_UNAVAILABLE",
      ].includes(checkoutError.code);

      if (
        !checkoutError.uncertain &&
        safeToRelease
      ) {
        clearPendingRequest();

        setAcceptedTerms(false);

        if (
          checkoutError.code ===
          "CHECKOUT_CHANGED"
        ) {
          handleCheckoutChanged(
            checkoutError,
            checkoutRef.current
          );
        }
      } else {
        // Do not generate a new order request.
        // Retry the same idempotent request.

        toast.error(
          "Order placement could not be confirmed. Retry the same request."
        );
      }

      return false;
    }
  }

  // CHECKOUT ELIGIBILITY

  const canPlaceOrder = Boolean(
    checkout?.canPlaceOrder &&
    checkout?.checkoutToken &&
    checkout?.idempotencyKey &&
    selectedAddressId &&
    paymentMethod === "cod" &&
    remainingSeconds > 0 &&
    acceptedTerms &&
    !reviewRequired &&
    !previewLoading &&
    !addressesLoading &&
    !addressSaving &&
    !paymentLoading &&
    !paymentError &&
    !submitting &&
    !pendingRequest &&
    !error &&
    online
  );

  // VERIFY AND PLACE ORDER

  async function submitOrder() {
    if (
      submitLock.current ||
      pendingRef.current ||
      !canPlaceOrder
    ) {
      return false;
    }

    submitLock.current = true;

    setSubmitting(true);

    setError(null);

    const currentCheckout =
      checkoutRef.current;

    try {
      if (
        getRemainingSeconds(currentCheckout) <= 0
      ) {
        setError({
          code: "CHECKOUT_EXPIRED",

          message:
            "Your checkout has expired. Refresh your checkout.",
        });

        return false;
      }

      const request = {
        checkoutToken:
          currentCheckout.checkoutToken,

        idempotencyKey:
          currentCheckout.idempotencyKey,
      };

      // Verify immediately before placement.

      try {
        const verification =
          await verifyCheckout(request);

        if (
          verification.success === false ||
          verification.valid === false
        ) {
          handleCheckoutChanged(
            verification,
            currentCheckout
          );

          return false;
        }
      } catch (requestError) {
        const checkoutError =
          getCheckoutError(requestError);

        setError(checkoutError);

        setAcceptedTerms(false);

        if (
          checkoutError.code ===
          "CHECKOUT_CHANGED"
        ) {
          handleCheckoutChanged(
            checkoutError,
            currentCheckout
          );
        }

        return false;
      }

      // Persist before sending the order request.

      const persisted =
        savePendingRequest(
          storageKey,
          request
        );

      if (!persisted) {
        setError({
          code: "STORAGE_UNAVAILABLE",

          message:
            "Enable browser session storage before placing your order.",
        });

        return false;
      }

      pendingRef.current = request;

      setPendingRequest(request);

      return await sendPlacement(request);
    } finally {
      submitLock.current = false;

      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  }

  // RETRY UNCERTAIN ORDER PLACEMENT

  async function retryOrder() {
    if (
      submitLock.current ||
      !pendingRef.current ||
      !online
    ) {
      return false;
    }

    submitLock.current = true;

    setSubmitting(true);

    setError(null);

    try {
      // Do not verify an expired token here.
      // The placement endpoint checks existing
      // orders before checking token expiration.

      return await sendPlacement(
        pendingRef.current
      );
    } finally {
      submitLock.current = false;

      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  }

  // SELECTED ADDRESS

  const selectedAddress =
    addresses.find(
      (address) =>
        getAddressId(address) ===
        selectedAddressId
    ) || null;

  return {
    addresses,

    selectedAddress,

    selectedAddressId,

    addressesLoading,

    addressError,

    addressSaving,

    loadAddresses,

    selectAddress,

    saveAddress,

    paymentMethods,

    paymentMethod,

    paymentLoading,

    paymentError,

    loadPaymentMethods,

    selectPaymentMethod,

    checkout,

    previewLoading,

    loadPreview,

    error,

    remainingSeconds,

    expired:
      Boolean(checkout) &&
      remainingSeconds <= 0,

    reviewRequired,

    previousCheckout,

    changes,

    acceptChanges,

    acceptedTerms,

    setAcceptedTerms,

    submitting,

    pendingRequest,

    online,

    canPlaceOrder,

    submitOrder,

    retryOrder,
  };
}