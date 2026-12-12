import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  Trash2,
  AlertCircle,
  AlertTriangle,
  LoaderCircle,
  RefreshCw,
  Package,
  ShieldCheck,
  X,
   WifiOff,
  Clock3,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
} from "lucide-react";

import useCart from "../../hooks/useCart";

const MAX_ITEM_QUANTITY = 99;

// FORMAT CURRENCY

function formatCurrency(value) {
  return `Rs. ${Number(value || 0).toLocaleString(
    "en-LK",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

// PRODUCT IMAGE

function CartProductImage({ item }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="flex h-28 w-28 shrink-0
        items-center justify-center overflow-hidden
        rounded-xl bg-[#F0F1EC]
        sm:h-32 sm:w-32"
    >
      {item.image && !failed ? (
        <img
          src={item.image}
          alt={item.name}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Package
          size={32}
          className="text-[#A2ABA4]"
        />
      )}
    </div>
  );
}

// QUANTITY CONTROL

function QuantityControl({
  item,
  disabled,
  updating,
  onUpdate,
}) {
  const maxQuantity = Math.min(
    item.maxQuantity || 0,
    MAX_ITEM_QUANTITY
  );

  const canDecrease =
    item.quantity > 1 &&
    maxQuantity > 0;

  const canIncrease =
    item.isAvailable &&
    item.quantity < maxQuantity;

  function decreaseQuantity() {
    const nextQuantity = Math.min(
      item.quantity - 1,
      maxQuantity
    );

    if (nextQuantity >= 1) {
      onUpdate(nextQuantity);
    }
  }

  return (
    <div
      className="inline-flex items-center
        overflow-hidden rounded-lg
        border border-[#DCDDD7] bg-white"
    >
      <button
        type="button"
        aria-label={`Decrease quantity of ${item.name}`}
        disabled={
          disabled ||
          !canDecrease
        }
        onClick={decreaseQuantity}
        className="flex h-10 w-10 items-center
          justify-center transition
          hover:bg-[#E8EEE5]
          disabled:cursor-not-allowed
          disabled:opacity-40"
      >
        <Minus size={16} />
      </button>

      <div
        className="flex h-10 min-w-10
          items-center justify-center
          border-x border-[#DCDDD7]
          px-2 text-sm font-semibold
          text-[#1D392F]"
        aria-live="polite"
      >
        {updating ? (
          <LoaderCircle
            size={16}
            className="animate-spin"
          />
        ) : (
          item.quantity
        )}
      </div>

      <button
        type="button"
        aria-label={`Increase quantity of ${item.name}`}
        disabled={
          disabled ||
          !canIncrease
        }
        onClick={() =>
          onUpdate(item.quantity + 1)
        }
        className="flex h-10 w-10 items-center
          justify-center transition
          hover:bg-[#E8EEE5]
          disabled:cursor-not-allowed
          disabled:opacity-40"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}

// CART PRODUCT ROW

function CartItem({
  item,
  disabled,
  busyAction,
  onUpdate,
  onRemove,
}) {
  const updating =
    busyAction?.action === "update" &&
    busyAction?.productId === item.productId;

  const removing =
    busyAction?.action === "remove" &&
    busyAction?.productId === item.productId;

  const hasDiscount =
    item.salePrice !== null &&
    item.salePrice < item.price;

  return (
    <article
      className="rounded-2xl border
        border-[#DCDDD7] bg-white p-4
        sm:p-5"
    >
      <div
        className="flex flex-col gap-4
          sm:flex-row"
      >
        <CartProductImage
          key={item.image}
          item={item}
        />

        <div className="min-w-0 flex-1">
          <div
            className="flex items-start
              justify-between gap-3"
          >
            <div>
              {item.slug &&
              item.availabilityStatus !== "inactive" ? (
                <Link
                  to={`/products/${item.slug}`}
                  className="text-base font-semibold
                    text-[#1D392F]
                    hover:text-[#1F483A]
                    hover:underline sm:text-lg"
                >
                  {item.name}
                </Link>
              ) : (
                <h3
                  className="text-base font-semibold
                    text-[#1D392F] sm:text-lg"
                >
                  {item.name}
                </h3>
              )}

              {item.sku && (
                <p
                  className="mt-1 text-xs
                    text-[#737D76]"
                >
                  SKU: {item.sku}
                </p>
              )}
            </div>

            <button
              type="button"
              aria-label={`Remove ${item.name}`}
              title="Remove product"
              disabled={disabled}
              onClick={onRemove}
              className="rounded-lg p-2
                text-[#737D76] transition
                hover:bg-red-50
                hover:text-red-600
                disabled:opacity-40"
            >
              {removing ? (
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />
              ) : (
                <Trash2 size={19} />
              )}
            </button>
          </div>

          <div
            className="mt-3 flex flex-wrap
              items-center gap-2"
          >
            {item.effectivePrice !== null ? (
              <>
                <span
                  className="font-semibold
                    text-[#1F483A]"
                >
                  {formatCurrency(
                    item.effectivePrice
                  )}
                </span>

                {hasDiscount && (
                  <span
                    className="text-sm
                      text-[#737D76] line-through"
                  >
                    {formatCurrency(item.price)}
                  </span>
                )}
              </>
            ) : (
              <span
                className="text-sm
                  text-[#737D76]"
              >
                Price unavailable
              </span>
            )}
          </div>

          {item.isAvailable ? (
            <p
              className="mt-2 text-xs
                font-medium text-green-700"
            >
              In stock
            </p>
          ) : (
            <div
              className="mt-3 flex items-start
                gap-2 rounded-lg bg-amber-50
                p-3 text-sm text-amber-800"
            >
              <AlertTriangle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>
                {item.availabilityMessage ||
                  "This product is unavailable."}
              </span>
            </div>
          )}

          <div
            className="mt-4 flex flex-wrap
              items-center justify-between gap-4"
          >
            <QuantityControl
              item={item}
              disabled={disabled}
              updating={updating}
              onUpdate={onUpdate}
            />

            <div className="text-right">
              <p
                className="text-xs
                  text-[#737D76]"
              >
                Item total
              </p>

              <p
                className={`mt-1 font-semibold ${
                  item.isAvailable
                    ? "text-[#1D392F]"
                    : "text-[#737D76]"
                }`}
              >
                {item.effectivePrice !== null
                  ? formatCurrency(item.lineTotal)
                  : "Unavailable"}
              </p>

              {!item.isAvailable && (
                <p
                  className="mt-1 text-xs
                    text-amber-700"
                >
                  Excluded from subtotal
                </p>
              )}
            </div>
          </div>

          {item.availabilityStatus ===
            "insufficient-stock" &&
            item.maxQuantity > 0 && (
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onUpdate(item.maxQuantity)
                }
                className="mt-3 text-sm
                  font-medium text-[#1F483A]
                  underline underline-offset-4
                  disabled:opacity-40"
              >
                Reduce quantity to{" "}
                {item.maxQuantity}
              </button>
            )}
        </div>
      </div>
    </article>
  );
}

// CONFIRMATION MODAL

function ConfirmationModal({
  title,
  message,
  confirmLabel,
  busy,
  onClose,
  onConfirm,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    const previousOverflow =
      document.body.style.overflow;

    dialog.showModal();

    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-confirmation-title"
      aria-describedby="cart-confirmation-message"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !busy
        ) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto
        max-h-[90vh] w-11/12 max-w-md
        overflow-y-auto rounded-2xl bg-white
        p-0 shadow-2xl backdrop:bg-black/50"
    >
      <div className="p-6">
        <div
          className="flex items-start
            justify-between"
        >
          <div
            className="flex h-12 w-12
              items-center justify-center
              rounded-full bg-red-50"
          >
            <AlertTriangle
              size={24}
              className="text-red-600"
            />
          </div>

          <button
            type="button"
            aria-label="Close confirmation"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg p-2
              text-[#737D76]
              hover:bg-gray-100
              disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        <h2
          id="cart-confirmation-title"
          className="mt-4 text-xl
            font-semibold text-[#1D392F]"
        >
          {title}
        </h2>

        <p
          id="cart-confirmation-message"
          className="mt-2 text-sm
            leading-6 text-[#737D76]"
        >
          {message}
        </p>

        <div
          className="mt-6 grid
            grid-cols-2 gap-3"
        >
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onClose}
            className="rounded-xl border
              border-[#DCDDD7] px-4 py-3
              text-sm font-semibold
              text-[#1D392F]
              hover:bg-[#F8F7F4]
              disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="flex items-center
              justify-center gap-2
              rounded-xl bg-red-600
              px-4 py-3 text-sm
              font-semibold text-white
              hover:bg-red-700
              disabled:opacity-50"
          >
            {busy && (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            )}

            {busy
              ? "Removing..."
              : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

// ORDER SUMMARY

function OrderSummary({
  cart,
  disabled,
  checkoutEligible,
  validating,
  onCheckout,
}) {
  const canCheckout =
    checkoutEligible &&
    !disabled &&
    !validating;

  return (
    <aside
      className="h-fit rounded-2xl
        border border-[#DCDDD7]
        bg-white p-5 sm:p-6
        lg:sticky lg:top-28"
    >
      <h2
        className="text-xl font-semibold
          text-[#1D392F]"
      >
        Order Summary
      </h2>

      <div className="mt-6 space-y-4">
        <div
          className="flex justify-between
            gap-3 text-sm"
        >
          <span className="text-[#737D76]">
            Total quantity
          </span>

          <span className="font-medium">
            {cart.totalItems}
          </span>
        </div>

        <div
          className="flex justify-between
            gap-3 text-sm"
        >
          <span className="text-[#737D76]">
            Original subtotal
          </span>

          <span className="font-medium">
            {formatCurrency(
              cart.originalSubtotal
            )}
          </span>
        </div>

        <div
          className="flex justify-between
            gap-3 text-sm"
        >
          <span className="text-[#737D76]">
            Discount savings
          </span>

          <span
            className="font-medium
              text-green-700"
          >
            − {formatCurrency(cart.savings)}
          </span>
        </div>

        <div
          className="flex justify-between
            gap-3 text-sm"
        >
          <span className="text-[#737D76]">
            Delivery
          </span>

          <span
            className="text-right
              text-[#737D76]"
          >
            Calculated at checkout
          </span>
        </div>
      </div>

      <div
        className="my-5 border-t
          border-[#DCDDD7]"
      />

      <div
        className="flex items-center
          justify-between gap-3"
      >
        <span
          className="font-semibold
            text-[#1D392F]"
        >
          Subtotal
        </span>

        <span
          className="text-xl font-bold
            text-[#1F483A]"
        >
          {formatCurrency(cart.subtotal)}
        </span>
      </div>

      {cart.savings > 0 && (
        <div
          className="mt-4 rounded-lg
            bg-[#E8EEE5] p-3 text-sm
            text-[#1F483A]"
        >
          You are saving{" "}
          <strong>
            {formatCurrency(cart.savings)}
          </strong>{" "}
          on this order.
        </div>
      )}

      {cart.unavailableItems > 0 && (
        <div
          className="mt-4 flex gap-2
            rounded-lg bg-amber-50 p-3
            text-sm text-amber-800"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          <span>
            Update or remove unavailable
            products before proceeding.
          </span>
        </div>
      )}

      <button
  type="button"
  disabled={!canCheckout}
  onClick={onCheckout}
  className="mt-6 flex w-full
    items-center justify-center
    gap-2 rounded-xl bg-[#1F483A]
    px-4 py-3.5 text-sm
    font-semibold text-white
    transition hover:bg-[#17382D]
    disabled:cursor-not-allowed
    disabled:bg-gray-200
    disabled:text-gray-500"
>
  {validating ? (
    <LoaderCircle
      size={18}
      className="animate-spin"
    />
  ) : (
    <ArrowRight size={18} />
  )}

  {validating
    ? "Validating Cart..."
    : "Proceed to Checkout"}
</button>

{!checkoutEligible && !validating && (
  <p
    className="mt-3 text-center
      text-xs leading-5 text-amber-700"
  >
    Resolve all cart issues before
    proceeding to checkout.
  </p>
)}

      <Link
        to="/products"
        className="mt-3 flex w-full
          items-center justify-center
          gap-2 rounded-xl border
          border-[#DCDDD7] px-4 py-3
          text-sm font-semibold
          text-[#1F483A]
          hover:bg-[#F8F7F4]"
      >
        <ArrowLeft size={16} />

        Continue Shopping
      </Link>

      <div
        className="mt-5 flex items-center
          justify-center gap-2 text-xs
          text-[#737D76]"
      >
        <ShieldCheck size={16} />

        Your cart is saved to your account
      </div>
    </aside>
  );
}

// LOADING STATE

function CartSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading shopping cart"
      className="grid animate-pulse
        gap-6 lg:grid-cols-[1fr_360px]"
    >
      <div className="space-y-4">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex gap-4 rounded-2xl
              border border-[#DCDDD7]
              bg-white p-5"
          >
            <div
              className="h-28 w-28
                rounded-xl bg-gray-200"
            />

            <div className="flex-1 space-y-4">
              <div
                className="h-5 w-3/4
                  rounded bg-gray-200"
              />

              <div
                className="h-4 w-1/3
                  rounded bg-gray-200"
              />

              <div
                className="h-10 w-28
                  rounded bg-gray-200"
              />
            </div>
          </div>
        ))}
      </div>

      <div
        className="h-80 rounded-2xl
          border border-[#DCDDD7]
          bg-white p-6"
      >
        <div
          className="h-6 w-40
            rounded bg-gray-200"
        />

        <div className="mt-8 space-y-5">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-4 rounded
                bg-gray-200"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// EMPTY CART

function EmptyCart() {
  return (
    <div
      className="flex flex-col
        items-center justify-center
        rounded-2xl border
        border-[#DCDDD7] bg-white
        px-6 py-20 text-center"
    >
      <div
        className="flex h-24 w-24
          items-center justify-center
          rounded-full bg-[#E8EEE5]"
      >
        <ShoppingBag
          size={42}
          strokeWidth={1.5}
          className="text-[#1F483A]"
        />
      </div>

      <h2
        className="mt-6 text-2xl
          font-semibold text-[#1D392F]"
      >
        Your shopping cart is empty
      </h2>

      <p
        className="mt-3 max-w-md
          text-sm leading-6 text-[#737D76]"
      >
        Explore our furniture collection
        and discover beautiful pieces
        for your living space.
      </p>

      <Link
        to="/products"
        className="mt-7 inline-flex
          items-center gap-2 rounded-xl
          bg-[#1F483A] px-6 py-3
          text-sm font-semibold text-white
          hover:bg-[#17382D]"
      >
        Explore Products

        <ArrowRight size={18} />
      </Link>
    </div>
  );
}

// ERROR STATE

function CartError({
  message,
  onRetry,
  loading,
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border
        border-red-200 bg-red-50 p-6"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          size={22}
          className="shrink-0 text-red-600"
        />

        <div>
          <h3
            className="font-semibold
              text-red-800"
          >
            Unable to load your cart
          </h3>

          <p
            className="mt-1 text-sm
              text-red-700"
          >
            {message}
          </p>

          <button
            type="button"
            disabled={loading}
            onClick={onRetry}
            className="mt-4 inline-flex
              items-center gap-2 rounded-lg
              bg-white px-4 py-2
              text-sm font-semibold
              text-red-700
              disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />

            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}

function CartSyncStatus({
  online,
  syncing,
  lastSyncedAt,
  recoveryRequired,
  onRefresh,
}) {
  return (
    <div className="mb-5 space-y-3">
      {!online && (
        <div
          role="alert"
          className="flex items-start gap-3
            rounded-xl border border-amber-200
            bg-amber-50 p-4 text-amber-800"
        >
          <WifiOff
            size={20}
            className="shrink-0"
          />

          <div>
            <p className="font-semibold">
              You are offline
            </p>

            <p className="mt-1 text-sm">
              Cart updates and checkout are
              unavailable until you reconnect.
            </p>
          </div>
        </div>
      )}

      {recoveryRequired && (
        <div
          role="alert"
          className="rounded-xl border
            border-amber-200 bg-amber-50
            p-4 text-amber-800"
        >
          <p className="font-semibold">
            Cart update requires verification
          </p>

          <p className="mt-1 text-sm">
            Your previous request may have
            succeeded. Refresh your cart
            before repeating the operation.
          </p>

          <button
            type="button"
            disabled={!online || syncing}
            onClick={() => onRefresh()}
            className="mt-3 rounded-lg
              border border-amber-300
              bg-white px-4 py-2
              text-sm font-medium
              disabled:opacity-50"
          >
            Refresh Cart
          </button>
        </div>
      )}

      <div
        className="flex flex-wrap
          items-center justify-between gap-2
          text-xs text-[#737D76]"
      >
        <div className="flex items-center gap-2">
          {syncing ? (
            <RefreshCw
              size={14}
              className="animate-spin"
            />
          ) : (
            <Clock3 size={14} />
          )}

          {syncing
            ? "Checking current prices and stock..."
            : lastSyncedAt
              ? `Last synchronized: ${new Date(
                  lastSyncedAt
                ).toLocaleTimeString("en-LK")}`
              : "Waiting for synchronization"}
        </div>

        {online && (
          <span
            className="flex items-center
              gap-1.5 text-green-700"
          >
            <span
              className="h-2 w-2
                rounded-full bg-green-500"
            />

            Connected
          </span>
        )}
      </div>
    </div>
  );
}

function PriceChangeNotice({
  changes,
  reviewRequired,
  disabled,
  onAccept,
}) {
  if (
    changes.length === 0 &&
    !reviewRequired
  ) {
    return null;
  }

  return (
    <section
      role="alert"
      className="mb-6 rounded-2xl
        border border-amber-200
        bg-amber-50 p-5"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          size={22}
          className="mt-0.5 shrink-0
            text-amber-700"
        />

        <div className="min-w-0 flex-1">
          <h2
            className="font-semibold
              text-amber-900"
          >
            Your shopping cart has changed
          </h2>

          <p
            className="mt-1 text-sm
              text-amber-800"
          >
            Review the current product prices
            and quantities before checkout.
          </p>

          {changes.length > 0 && (
            <div className="mt-4 space-y-3">
              {changes.map((change) => (
                <div
                  key={change.productId}
                  className="rounded-xl
                    border border-amber-200
                    bg-white p-4"
                >
                  <p
                    className="font-medium
                      text-[#1D392F]"
                  >
                    {change.name}
                  </p>

                  <div
                    className="mt-2 flex
                      flex-wrap items-center gap-3
                      text-sm"
                  >
                    <span
                      className="text-[#737D76]
                        line-through"
                    >
                      {formatCurrency(
                        change.previousPrice
                      )}
                    </span>

                    <ArrowRight
                      size={16}
                      className="text-[#737D76]"
                    />

                    <span
                      className="font-semibold
                        text-[#1F483A]"
                    >
                      {formatCurrency(
                        change.currentPrice
                      )}
                    </span>
                  </div>

                  <div
                    className={`mt-2 flex
                      items-center gap-2 text-xs ${
                        change.difference > 0
                          ? "text-red-600"
                          : "text-green-700"
                      }`}
                  >
                    {change.difference > 0 ? (
                      <TrendingUp size={16} />
                    ) : (
                      <TrendingDown size={16} />
                    )}

                    {change.difference > 0
                      ? "Price increased by "
                      : "Price decreased by "}

                    {formatCurrency(
                      Math.abs(
                        change.difference
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            disabled={disabled}
            onClick={onAccept}
            className="mt-4 inline-flex
              items-center gap-2 rounded-xl
              bg-[#1F483A] px-5 py-3
              text-sm font-semibold text-white
              hover:bg-[#17382D]
              disabled:opacity-50"
          >
            <CheckCircle2 size={17} />

            Accept Updated Cart
          </button>
        </div>
      </div>
    </section>
  );
}

// MAIN CART PAGE

export default function Cart() {
  const navigate = useNavigate();

const {
  cart,
  items,
  totalItems,
  loading,
  syncing,
  online,
  error,
  isBusy,
  busyAction,
  canCheckout,
  priceChanges,
  reviewRequired,
  recoveryRequired,
  lastSyncedAt,
  refreshCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  acceptCartChanges,
  prepareCheckout,
} = useCart();

  const [confirmation, setConfirmation] =
    useState(null);

  // Refresh current product prices and stock
  // when entering the shopping cart page.

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const disabled =
  loading ||
  isBusy ||
  !online ||
  recoveryRequired ||
  Boolean(error);
  async function handleConfirm() {
    if (!confirmation || isBusy) {
      return;
    }

    const success =
      confirmation.type === "clear"
        ? await clearCart()
        : await removeFromCart(
            confirmation.item.productId
          );

    if (success) {
      setConfirmation(null);
    }
  }

  async function handleCheckout() {
  if (!canCheckout) {
    return;
  }

  const quotation = await prepareCheckout();

  if (!quotation) {
    return;
  }

  navigate("/checkout", {
    state: {
      checkoutToken: quotation.token,

      expiresAt: quotation.expiresAt,
    },
  });
}

  return (
    <main
      className="min-h-screen
        bg-[#F8F7F4] py-8 sm:py-12"
    >
      <div
        className="mx-auto max-w-7xl
          px-4 sm:px-6 lg:px-8"
      >
        {/* BREADCRUMB */}

        <div
          className="flex items-center
            gap-2 text-sm text-[#737D76]"
        >
          <Link
            to="/shop"
            className="hover:text-[#1F483A]"
          >
            Home
          </Link>

          <span>/</span>

          <span className="text-[#1D392F]">
            Shopping Cart
          </span>
        </div>

        {/* PAGE HEADER */}

        <div
          className="mb-8 mt-6 flex
            flex-wrap items-end
            justify-between gap-4"
        >
          <div>
            <h1
              className="font-serif text-3xl
                font-semibold text-[#1D392F]
                sm:text-4xl"
            >
              Shopping Cart
            </h1>

            <p
              className="mt-2 text-sm
                text-[#737D76]"
            >
              Review your selected furniture
              before proceeding to checkout.
            </p>
          </div>

          <button
            type="button"
            disabled={loading || isBusy}
            onClick={refreshCart}
            className="inline-flex
              items-center gap-2 rounded-lg
              border border-[#DCDDD7]
              bg-white px-4 py-2.5
              text-sm font-medium
              text-[#1F483A]
              hover:bg-[#E8EEE5]
              disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh
          </button>
        </div>

        <CartSyncStatus
  online={online}
  syncing={syncing}
  lastSyncedAt={lastSyncedAt}
  recoveryRequired={recoveryRequired}
  onRefresh={refreshCart}
/>

<PriceChangeNotice
  changes={priceChanges}
  reviewRequired={reviewRequired}
  disabled={disabled || syncing}
  onAccept={acceptCartChanges}
/>

        {/* ERROR */}

        {error && (
          <div className="mb-6">
            <CartError
              message={error}
              loading={loading}
              onRetry={refreshCart}
            />
          </div>
        )}

        {/* LOADING */}

        {loading && items.length === 0 ? (
          <CartSkeleton />
        ) : !error && items.length === 0 ? (
          <EmptyCart />
        ) : items.length > 0 ? (
          <div
            className="grid items-start
              gap-6
              lg:grid-cols-[minmax(0,1fr)_360px]"
          >
            {/* CART ITEMS */}

            <section>
              <div
                className="mb-4 flex
                  items-center
                  justify-between gap-3"
              >
                <p
                  className="text-sm
                    text-[#737D76]"
                >
                  {items.length}{" "}
                  {items.length === 1
                    ? "product"
                    : "products"}{" "}
                  · {totalItems}{" "}
                  {totalItems === 1
                    ? "item"
                    : "items"}
                </p>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    setConfirmation({
                      type: "clear",
                    })
                  }
                  className="inline-flex
                    items-center gap-2
                    text-sm font-medium
                    text-red-600
                    hover:text-red-700
                    disabled:opacity-40"
                >
                  <Trash2 size={16} />

                  Clear Cart
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item) => (
                  <CartItem
                    key={item.productId}
                    item={item}
                    disabled={disabled}
                    busyAction={busyAction}
                    onUpdate={(quantity) =>
                      updateQuantity(
                        item.productId,
                        quantity
                      )
                    }
                    onRemove={() =>
                      setConfirmation({
                        type: "remove",
                        item,
                      })
                    }
                  />
                ))}
              </div>

              <Link
                to="/products"
                className="mt-6 inline-flex
                  items-center gap-2
                  text-sm font-semibold
                  text-[#1F483A]
                  hover:underline"
              >
                <ArrowLeft size={17} />

                Continue Shopping
              </Link>
            </section>

            {/* ORDER SUMMARY */}

            <OrderSummary
  cart={cart}
  disabled={disabled}
  checkoutEligible={canCheckout}
  validating={
    busyAction?.action === "checkout"
  }
  onCheckout={handleCheckout}
/>
          </div>
        ) : null}
      </div>

      {/* CONFIRMATION MODAL */}

      {confirmation && (
        <ConfirmationModal
          title={
            confirmation.type === "clear"
              ? "Clear shopping cart?"
              : "Remove product?"
          }
          message={
            confirmation.type === "clear"
              ? "Are you sure you want to remove all products from your shopping cart?"
              : `Are you sure you want to remove ${confirmation.item.name} from your shopping cart?`
          }
          confirmLabel={
            confirmation.type === "clear"
              ? "Clear Cart"
              : "Remove"
          }
          busy={isBusy || loading}
          onClose={() =>
            setConfirmation(null)
          }
          onConfirm={handleConfirm}
        />
      )}
    </main>
  );
}