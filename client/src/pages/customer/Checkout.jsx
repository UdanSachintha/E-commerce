import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowLeft,
  MapPin,
  Plus,
  CheckCircle2,
  Truck,
  ShoppingBag,
  CreditCard,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  getAddresses,
} from "../../services/addressApi";

import useShippingQuote from
  "../../hooks/useShippingQuote";

import ShippingSummary from
  "../../components/account/ShippingSummary";

// COMMON STYLES

const panelClass =
  "rounded-xl border border-[#DCDDD7] " +
  "bg-white p-5 sm:p-6";

const primaryButton =
  "inline-flex items-center justify-center " +
  "gap-2 rounded-lg bg-[#1F483A] px-5 py-3 " +
  "text-sm font-medium text-white " +
  "transition hover:bg-[#16382C] " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center " +
  "gap-2 rounded-lg border border-[#DCDDD7] " +
  "px-4 py-3 text-sm font-medium text-[#1F483A] " +
  "transition hover:bg-[#E8EEE5]";

// CHECKOUT PROGRESS

function CheckoutProgress() {
  const steps = [
    {
      name: "Cart",
      icon: ShoppingBag,
      completed: true,
    },
    {
      name: "Delivery",
      icon: Truck,
      active: true,
    },
    {
      name: "Payment",
      icon: CreditCard,
    },
    {
      name: "Confirmation",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 rounded-xl border border-[#DCDDD7] bg-white p-4 sm:p-6">
      {steps.map((step, index) => {
        const Icon = step.icon;

        return (
          <div
            key={step.name}
            className="relative flex flex-col items-center gap-2"
          >
            {index < steps.length - 1 && (
              <div className="absolute left-[65%] top-5 h-px w-[70%] bg-[#DCDDD7]" />
            )}

            <div
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ${
                step.completed || step.active
                  ? "bg-[#1F483A] text-white"
                  : "bg-[#F8F7F4] text-[#737D76]"
              }`}
            >
              <Icon size={18} />
            </div>

            <span
              className={`text-center text-[10px] sm:text-xs ${
                step.active
                  ? "font-semibold text-[#1F483A]"
                  : "text-[#737D76]"
              }`}
            >
              {step.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ADDRESS SELECTION CARD

function DeliveryAddressCard({
  address,
  selected,
  onSelect,
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition sm:p-5 ${
        selected
          ? "border-[#1F483A] bg-[#F5F8F4]"
          : "border-[#DCDDD7] bg-white hover:border-[#1F483A]/50"
      }`}
    >
      <input
        type="radio"
        name="deliveryAddress"
        value={address._id}
        checked={selected}
        onChange={() =>
          onSelect(address._id)
        }
        className="mt-1 h-4 w-4 shrink-0 accent-[#1F483A]"
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[#1D392F]">
            {address.label}
          </span>

          {address.isDefault && (
            <span className="rounded-full bg-[#E8EEE5] px-2.5 py-1 text-[11px] font-medium text-[#1F483A]">
              Default
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1 break-words text-sm leading-relaxed text-[#737D76]">
          <p className="font-medium text-[#1D392F]">
            {address.fullName}
          </p>

          <p>{address.addressLine1}</p>

          {address.addressLine2 && (
            <p>{address.addressLine2}</p>
          )}

          <p>
            {address.city},{" "}
            {address.district}
          </p>

          <p>
            {address.province} Province
          </p>

          <p>
            {address.postalCode},{" "}
            {address.country}
          </p>

          <p className="pt-1">
            {address.phone}
          </p>
        </div>
      </div>

      {selected && (
        <CheckCircle2
          size={20}
          className="shrink-0 text-[#1F483A]"
        />
      )}
    </label>
  );
}

// MAIN CHECKOUT PAGE

export default function Checkout() {
  const [addresses, setAddresses] =
    useState([]);

  const [
    selectedAddressId,
    setSelectedAddressId,
  ] = useState("");

  const [
    addressLoading,
    setAddressLoading,
  ] = useState(true);

  const [
    addressError,
    setAddressError,
  ] = useState("");

  const [
    addressRevision,
    setAddressRevision,
  ] = useState(0);

  const requestRef = useRef(null);

  // SHIPPING QUOTE

  const shippingState = useShippingQuote(
    selectedAddressId,
    addressRevision
  );

  // LOAD CUSTOMER ADDRESSES

  const loadAddresses =
    useCallback(async () => {
      requestRef.current?.abort();

      const controller =
        new AbortController();

      requestRef.current = controller;

      setAddressLoading(true);

      setAddressError("");

      try {
        const response =
          await getAddresses(
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        const savedAddresses =
          response.addresses || [];

        setAddresses(savedAddresses);

        setSelectedAddressId(
          (previous) => {
            const stillExists =
              savedAddresses.some(
                (address) =>
                  address._id === previous
              );

            if (stillExists) {
              return previous;
            }

            return (
              response.defaultAddress?._id ||
              savedAddresses[0]?._id ||
              ""
            );
          }
        );

        setAddressRevision(
          (previous) => previous + 1
        );
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setAddressError(
          error.response?.data?.message ||
            "Unable to load delivery addresses."
        );
      } finally {
        if (!controller.signal.aborted) {
          setAddressLoading(false);
        }
      }
    }, []);

  useEffect(() => {
    loadAddresses();

    return () => {
      requestRef.current?.abort();
    };
  }, [loadAddresses]);

  // REFRESH SAVED ADDRESSES WHEN RETURNING

  useEffect(() => {
    function handleVisibilityChange() {
      if (
        document.visibilityState ===
        "visible"
      ) {
        loadAddresses();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [loadAddresses]);

  const quoteReady =
    shippingState.canContinue &&
    !addressLoading &&
    !addressError;

  return (
    <main className="min-h-screen bg-[#F8F7F4]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* PAGE HEADER */}

        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F483A] hover:underline"
        >
          <ArrowLeft size={17} />

          Back to Shopping Cart
        </Link>

        <div className="mb-7 mt-5">
          <h1 className="font-serif text-3xl font-semibold text-[#1D392F] sm:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-sm text-[#737D76]">
            Complete your delivery information
            and review your order.
          </p>
        </div>

        <CheckoutProgress />

        {/* MAIN GRID */}

        <div className="mt-7 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_440px]">
          {/* LEFT COLUMN */}

          <div className="space-y-6">
            <section className={panelClass}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-[#E8EEE5] p-3">
                    <MapPin
                      size={23}
                      className="text-[#1F483A]"
                    />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-[#1D392F]">
                      Delivery Address
                    </h2>

                    <p className="mt-1 text-xs text-[#737D76]">
                      Select where to deliver
                      your order.
                    </p>
                  </div>
                </div>

                <Link
                  to="/account"
                  className={secondaryButton}
                >
                  <Plus size={17} />

                  Manage Addresses
                </Link>
              </div>

              {/* LOADING */}

              {addressLoading && (
                <div
                  role="status"
                  className="mt-6 animate-pulse space-y-4"
                >
                  <div className="h-40 rounded-xl bg-gray-100" />

                  <div className="h-40 rounded-xl bg-gray-100" />

                  <span className="sr-only">
                    Loading delivery addresses
                  </span>
                </div>
              )}

              {/* ERROR */}

              {!addressLoading &&
                addressError && (
                  <div
                    role="alert"
                    className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5"
                  >
                    <div className="flex items-start gap-2 text-red-700">
                      <AlertCircle
                        size={19}
                        className="shrink-0"
                      />

                      <p className="text-sm">
                        {addressError}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={loadAddresses}
                      className={`${secondaryButton} mt-4`}
                    >
                      <RefreshCw size={16} />

                      Try Again
                    </button>
                  </div>
                )}

              {/* EMPTY ADDRESSES */}

              {!addressLoading &&
                !addressError &&
                addresses.length === 0 && (
                  <div className="mt-6 rounded-xl border border-dashed border-[#DCDDD7] px-5 py-12 text-center">
                    <MapPin
                      size={38}
                      className="mx-auto text-[#1F483A]"
                    />

                    <h3 className="mt-4 font-semibold text-[#1D392F]">
                      No delivery addresses
                    </h3>

                    <p className="mt-2 text-sm text-[#737D76]">
                      Add a delivery address
                      before continuing.
                    </p>

                    <Link
                      to="/account"
                      className={`${primaryButton} mt-5`}
                    >
                      <Plus size={17} />

                      Add Delivery Address
                    </Link>
                  </div>
                )}

              {/* ADDRESS SELECTION */}

              {!addressLoading &&
                !addressError &&
                addresses.length > 0 && (
                  <fieldset className="mt-6 space-y-4">
                    <legend className="sr-only">
                      Select delivery address
                    </legend>

                    {addresses.map(
                      (address) => (
                        <DeliveryAddressCard
                          key={address._id}
                          address={address}
                          selected={
                            selectedAddressId ===
                            address._id
                          }
                          onSelect={
                            setSelectedAddressId
                          }
                        />
                      )
                    )}
                  </fieldset>
                )}
            </section>

            {/* DELIVERY INFORMATION */}

            <section className={panelClass}>
              <h2 className="text-lg font-semibold text-[#1D392F]">
                Delivery Information
              </h2>

              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3">
                  <Truck
                    size={20}
                    className="shrink-0 text-[#1F483A]"
                  />

                  <div>
                    <p className="text-sm font-medium text-[#1D392F]">
                      Standard Delivery
                    </p>

                    <p className="mt-1 text-sm leading-relaxed text-[#737D76]">
                      Delivery is available
                      across Sri Lanka,
                      subject to store availability.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={20}
                    className="shrink-0 text-[#1F483A]"
                  />

                  <div>
                    <p className="text-sm font-medium text-[#1D392F]">
                      Secure Checkout
                    </p>

                    <p className="mt-1 text-sm leading-relaxed text-[#737D76]">
                      Product prices and delivery
                      charges are calculated
                      securely by our server.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}

          <aside className="space-y-5 lg:sticky lg:top-24">
            <ShippingSummary
              addressId={
                addressLoading || addressError
                  ? ""
                  : selectedAddressId
              }
              shippingState={shippingState}
            />

            {/* NEXT STAGE PLACEHOLDER */}

            <div className={panelClass}>
              {quoteReady ? (
                <div className="mb-4 flex items-start gap-2 rounded-lg bg-[#E8EEE5] p-3">
                  <CheckCircle2
                    size={19}
                    className="shrink-0 text-[#1F483A]"
                  />

                  <p className="text-sm text-[#1F483A]">
                    Delivery information
                    successfully validated.
                  </p>
                </div>
              ) : (
                <p className="mb-4 text-sm text-[#737D76]">
                  A valid shipping quote is
                  required before continuing.
                </p>
              )}

              <button
                type="button"
                disabled
                className={`${primaryButton} w-full`}
              >
                <CreditCard size={18} />

                Continue to Payment
              </button>

              <p className="mt-3 text-center text-xs text-[#737D76]">
                Payment and order placement
                will be enabled in the next
                implementation stages.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}