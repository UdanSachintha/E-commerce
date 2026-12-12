import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import {
  ShieldCheck,
  AlertTriangle,
  LoaderCircle,
  ArrowLeft,
  ShoppingBag,
  CheckCircle2,
} from "lucide-react";

import useCart from "../../hooks/useCart";

import {
  verifyCartCheckout,
} from "../../services/cartApi";

function formatCurrency(value) {
  return `Rs. ${Number(value || 0).toLocaleString(
    "en-LK",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

export default function Checkout() {
  const location = useLocation();

  const {
    online,
    refreshCart,
  } = useCart();

  const checkoutToken =
    location.state?.checkoutToken;

  const expiresAt =
    location.state?.expiresAt;

  const [cart, setCart] = useState(null);

  const [loading, setLoading] =
    useState(Boolean(checkoutToken));

  const [error, setError] = useState(
    checkoutToken
      ? ""
      : "Please validate your shopping cart before checkout."
  );

  useEffect(() => {
    if (!checkoutToken) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    async function verifyCheckout() {
      setLoading(true);

      setError("");

      try {
        const response =
          await verifyCartCheckout(
            checkoutToken,
            controller.signal
          );

        if (!active) {
          return;
        }

        if (
          !response.success ||
          !response.checkout?.eligible
        ) {
          throw new Error(
            "Checkout validation failed."
          );
        }

        setCart(response.cart);
      } catch (error) {
        if (
          !active ||
          controller.signal.aborted
        ) {
          return;
        }

        setCart(null);

        setError(
          error.response?.data?.message ||
          "Unable to verify your shopping cart."
        );

        refreshCart({
          silent: true,
        });
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifyCheckout();

    return () => {
      active = false;

      controller.abort();
    };
  }, [
    checkoutToken,
    refreshCart,
  ]);

  useEffect(() => {
    if (!expiresAt) {
      return;
    }

    const remainingTime =
      new Date(expiresAt).getTime() -
      Date.now();

    function expireQuotation() {
      setCart(null);

      setError(
        "Your checkout quotation has expired. Return to your cart to validate it again."
      );
    }

    if (remainingTime <= 0) {
      expireQuotation();

      return;
    }

    const timeout = window.setTimeout(
      expireQuotation,
      remainingTime
    );

    return () => {
      window.clearTimeout(timeout);
    };
  }, [expiresAt]);

  return (
    <main
      className="min-h-screen
        bg-[#F8F7F4] py-10"
    >
      <div
        className="mx-auto max-w-4xl
          px-4 sm:px-6"
      >
        <Link
          to="/cart"
          className="inline-flex items-center
            gap-2 text-sm font-medium
            text-[#1F483A]"
        >
          <ArrowLeft size={17} />

          Back to Shopping Cart
        </Link>

        <h1
          className="mb-8 mt-6
            font-serif text-4xl
            font-semibold text-[#1D392F]"
        >
          Checkout
        </h1>

        {loading ? (
          <div
            className="flex flex-col
              items-center rounded-2xl
              border border-[#DCDDD7]
              bg-white p-12 text-center"
          >
            <LoaderCircle
              size={36}
              className="animate-spin
                text-[#1F483A]"
            />

            <p
              className="mt-4
                text-[#737D76]"
            >
              Verifying current prices
              and available stock...
            </p>
          </div>
        ) : error || !online || !cart ? (
          <div
            role="alert"
            className="rounded-2xl
              border border-amber-200
              bg-amber-50 p-6"
          >
            <AlertTriangle
              size={28}
              className="text-amber-700"
            />

            <h2
              className="mt-4 text-xl
                font-semibold text-amber-900"
            >
              Checkout unavailable
            </h2>

            <p
              className="mt-2 text-sm
                leading-6 text-amber-800"
            >
              {!online
                ? "Reconnect to the internet before checkout."
                : error ||
                  "Please validate your cart again."}
            </p>

            <Link
              to="/cart"
              className="mt-5 inline-flex
                items-center gap-2 rounded-xl
                bg-[#1F483A] px-5 py-3
                text-sm font-semibold
                text-white"
            >
              <ShoppingBag size={17} />

              Review Shopping Cart
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div
              className="flex items-start
                gap-3 rounded-2xl
                border border-green-200
                bg-green-50 p-5"
            >
              <CheckCircle2
                size={25}
                className="shrink-0
                  text-green-700"
              />

              <div>
                <h2
                  className="font-semibold
                    text-green-900"
                >
                  Shopping cart validated
                </h2>

                <p
                  className="mt-1 text-sm
                    text-green-800"
                >
                  Your product prices and
                  available quantities have
                  been checked successfully.
                </p>
              </div>
            </div>

            <section
              className="rounded-2xl
                border border-[#DCDDD7]
                bg-white p-6"
            >
              <h2
                className="text-xl
                  font-semibold text-[#1D392F]"
              >
                Order Summary
              </h2>

              <div
                className="mt-5
                  divide-y divide-[#DCDDD7]"
              >
                {cart.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center
                      justify-between gap-4 py-4"
                  >
                    <div>
                      <p
                        className="font-medium
                          text-[#1D392F]"
                      >
                        {item.name}
                      </p>

                      <p
                        className="mt-1 text-sm
                          text-[#737D76]"
                      >
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p
                      className="text-right
                        font-semibold
                        text-[#1F483A]"
                    >
                      {formatCurrency(
                        item.lineTotal
                      )}
                    </p>
                  </div>
                ))}
              </div>

              <div
                className="mt-5 flex
                  justify-between gap-4
                  border-t border-[#DCDDD7]
                  pt-5"
              >
                <span className="font-semibold">
                  Subtotal
                </span>

                <span
                  className="text-xl
                    font-bold text-[#1F483A]"
                >
                  {formatCurrency(
                    cart.subtotal
                  )}
                </span>
              </div>
            </section>

            <section
              className="rounded-2xl
                border border-[#DCDDD7]
                bg-white p-6"
            >
              <div
                className="flex items-center
                  gap-3"
              >
                <ShieldCheck
                  size={25}
                  className="text-[#1F483A]"
                />

                <h2
                  className="text-lg
                    font-semibold
                    text-[#1D392F]"
                >
                  Ready for Order Placement
                </h2>
              </div>

              <p
                className="mt-3 text-sm
                  leading-6 text-[#737D76]"
              >
                Your cart is ready for the
                next checkout step. Delivery
                information and order placement
                will be implemented in Stage 10.
                Stock has not been reserved.
              </p>

              <button
                type="button"
                disabled
                className="mt-5 w-full
                  cursor-not-allowed
                  rounded-xl bg-gray-200
                  px-5 py-3 font-semibold
                  text-gray-500"
              >
                Place Order
              </button>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}