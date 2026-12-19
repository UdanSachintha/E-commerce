import { useState } from "react";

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

import useCheckout from "../../hooks/useCheckout";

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

function CheckoutProgress({ payment }) {
  const steps = [
    {
      name: "Cart",
      icon: ShoppingBag,
      completed: true,
    },
    {
      name: "Delivery",
      icon: Truck,
      active: !payment,
      completed: payment,
    },
    {
      name: "Payment",
      icon: CreditCard,
      active: payment,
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
  const flow = useCheckout();
  const {
    addresses, selectedAddressId, addressesLoading: addressLoading,
    addressError, selectAddress, checkout, previewLoading, error,
    paymentMethods, paymentMethod, paymentLoading, paymentError,
    remainingSeconds, expired, pendingRequest, submitting, online,
  } = flow;
  const [payment, setPayment] = useState(false);
  const locked = submitting || Boolean(pendingRequest);
  const ready = Boolean(
    checkout?.shipping?.available && selectedAddressId && online &&
    !addressLoading && !addressError && !previewLoading &&
    !paymentLoading && !paymentError && !expired && !error && !locked
  );
  const time = [Math.floor(remainingSeconds / 60), remainingSeconds % 60]
    .map(value => String(value).padStart(2, "0")).join(":");

  function refresh() {
    if (locked) return;
    if (paymentError) flow.loadPaymentMethods();
    else flow.loadPreview();
  }

  const shippingState = {
    quote: checkout,
    loading: previewLoading || paymentLoading,
    error: pendingRequest ? "" : paymentError || error?.message,
    errorCode: error?.code,
    issues: error?.issues || [],
    isExpired: expired,
    refresh,
  };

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

        <CheckoutProgress payment={payment} />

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
                      onClick={() => flow.loadAddresses().catch(() => {})}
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
                  <fieldset disabled={locked} className="mt-6 space-y-4">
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
                            selectAddress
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

            <section className={panelClass + " space-y-4 text-sm text-[#1D392F]"}>
              {!online && <p role="alert">Reconnect to continue checkout.</p>}
              {pendingRequest ? (
                <>
                  <p role="status">
                    {submitting ? "Placing your order…" : "Order status is uncertain. Retry the same order to check its status."}
                  </p>
                  {error && <p role="alert">{error.message}</p>}
                  <button type="button" className={primaryButton + " w-full"}
                    disabled={!online || submitting} onClick={flow.retryOrder}>
                    {submitting ? "Please wait…" : "Retry Order"}
                  </button>
                </>
              ) : (
                <>
                  {ready && (
                    <p role="timer">Checkout expires in <strong className="tabular-nums">{time}</strong></p>
                  )}
                  {!payment ? (
                    <button type="button" className={primaryButton + " w-full"}
                      disabled={!ready} onClick={() => setPayment(true)}>
                      <CreditCard size={18} /> Continue to Payment
                    </button>
                  ) : (
                    <>
                      <fieldset disabled={locked || paymentLoading} className="space-y-3">
                        <legend className="mb-3 text-lg font-semibold">Payment Method</legend>
                        {paymentMethods.map(method => (
                          <label key={method.value}
                            className={"flex items-start gap-3 rounded-xl border p-4 " +
                              (!method.enabled ? "opacity-60" : paymentMethod === method.value
                                ? "border-[#1F483A] bg-[#F5F8F4]" : "cursor-pointer border-[#DCDDD7]")}>
                            <input type="radio" name="paymentMethod" className="mt-1 accent-[#1F483A]"
                              value={method.value} disabled={!method.enabled}
                              checked={paymentMethod === method.value}
                              onChange={() => flow.selectPaymentMethod(method.value)} />
                            <span>
                              <strong className="block">{method.label}</strong>
                              {method.enabled ? method.description : "Currently unavailable"}
                            </span>
                          </label>
                        ))}
                      </fieldset>
                      {flow.reviewRequired && ready && (
                        <div className="space-y-2 rounded-lg bg-amber-50 p-3">
                          <p role="alert">Your checkout changed. Review the updated items, delivery details and total above.</p>
                          <button type="button" className={secondaryButton} onClick={flow.acceptChanges}>
                            Accept Changes
                          </button>
                        </div>
                      )}
                      <label className="flex items-start gap-3">
                        <input type="checkbox" className="mt-1 accent-[#1F483A]"
                          checked={flow.acceptedTerms} disabled={!ready || flow.reviewRequired}
                          onChange={event => flow.setAcceptedTerms(event.target.checked)} />
                        I confirm my delivery details and agree to pay the order total on delivery.
                      </label>
                      <button type="button" className={primaryButton + " w-full"}
                        disabled={!ready || !flow.canPlaceOrder} onClick={flow.submitOrder}>
                        {submitting ? "Verifying order…" : "Place Order"}
                      </button>
                    </>
                  )}
                </>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
