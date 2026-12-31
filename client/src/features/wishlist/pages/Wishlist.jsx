import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Package,
  LoaderCircle,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  X,
  WifiOff,
} from "lucide-react";

import useWishlist from "../hooks/useWishlist";

import formatCurrency from "../../../shared/utils/formatCurrency";

// PRODUCT IMAGE

function ProductImage({ item }) {
  const [failed, setFailed] =
    useState(false);

  useEffect(() => {
    setFailed(false);
  }, [item.image]);

  return (
    <div
      className="aspect-[4/3] overflow-hidden
        bg-[#E8E5DC]"
    >
      {item.image && !failed ? (
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover
            transition-transform duration-500
            group-hover:scale-105"
        />
      ) : (
        <div
          className="flex h-full w-full
            items-center justify-center
            text-[#A4AEA5]"
        >
          <Package size={48} strokeWidth={1.2} />
        </div>
      )}
    </div>
  );
}

// AVAILABILITY STATUS

function AvailabilityBadge({ item }) {
  const available =
    item.availabilityStatus === "in-stock";

  const lowStock =
    item.availabilityStatus === "low-stock";

  return (
    <span
      className={`inline-flex items-center
        gap-1.5 rounded-full px-2.5 py-1
        text-xs font-medium ${
          available
            ? "bg-green-50 text-green-700"
            : lowStock
              ? "bg-amber-50 text-amber-700"
              : "bg-red-50 text-red-600"
        }`}
    >
      {available ? (
        <CheckCircle2 size={13} />
      ) : (
        <AlertTriangle size={13} />
      )}

      {item.availabilityMessage}
    </span>
  );
}

// WISHLIST PRODUCT CARD

function WishlistProductCard({
  item,
  disabled,
  cartBusy,
  busyAction,
  onRemove,
  onMove,
}) {
  const moving =
    busyAction?.action === "move" &&
    busyAction.productId ===
      String(item.productId);

  const removing =
    busyAction?.action === "remove" &&
    busyAction.productId ===
      String(item.productId);

  return (
    <article
      className="group flex flex-col
        overflow-hidden rounded-2xl
        border border-[#DCDDD7]
        bg-white transition-shadow
        hover:shadow-md"
    >
      <div className="relative">
        {item.slug ? (
          <Link to={`/products/${item.slug}`}>
            <ProductImage item={item} />
          </Link>
        ) : (
          <ProductImage item={item} />
        )}

        <button
          type="button"
          aria-label={`Remove ${item.name} from wishlist`}
          title="Remove from wishlist"
          disabled={disabled}
          onClick={() => onRemove(item)}
          className="absolute right-3 top-3
            flex h-10 w-10 items-center
            justify-center rounded-full
            bg-white text-red-500 shadow-sm
            transition hover:bg-red-50
            disabled:cursor-not-allowed
            disabled:opacity-50"
        >
          {removing ? (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          ) : (
            <Heart
              size={19}
              fill="currentColor"
            />
          )}
        </button>
      </div>

      <div
        className="flex flex-1
          flex-col p-4 sm:p-5"
      >
        <p
          className="text-xs font-medium
            uppercase tracking-wide
            text-[#737D76]"
        >
          {item.category?.name || "Product"}
        </p>

        {item.slug ? (
          <Link
            to={`/products/${item.slug}`}
            className="mt-2 line-clamp-2
              text-lg font-semibold
              text-[#1D392F]
              hover:text-[#1F483A]"
          >
            {item.name}
          </Link>
        ) : (
          <h2
            className="mt-2 text-lg
              font-semibold text-[#1D392F]"
          >
            {item.name}
          </h2>
        )}

        <div
          className="mt-3 flex flex-wrap
            items-center gap-2"
        >
          {item.effectivePrice !== null ? (
            <>
              <span
                className="text-lg font-bold
                  text-[#1F483A]"
              >
                {formatCurrency(
                  item.effectivePrice
                )}
              </span>

              {item.salePrice !== null && (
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

        <div className="mt-3">
          <AvailabilityBadge item={item} />
        </div>

        <p
          className="mt-3 text-xs
            text-[#737D76]"
        >
          Saved on{" "}
          {new Date(
            item.addedAt
          ).toLocaleDateString("en-GB")}
        </p>

        <div className="mt-auto pt-5">
          <button
            type="button"
            disabled={
              disabled ||
              cartBusy ||
              !item.isAvailable
            }
            onClick={() =>
              onMove(item.productId)
            }
            className="flex w-full
              items-center justify-center
              gap-2 rounded-xl
              bg-[#1F483A] px-4 py-3
              text-sm font-semibold text-white
              transition hover:bg-[#17382D]
              disabled:cursor-not-allowed
              disabled:bg-gray-200
              disabled:text-gray-500"
          >
            {moving ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <ShoppingBag size={17} />
            )}

            {moving
              ? "Moving to Cart..."
              : item.isAvailable
                ? "Move to Cart"
                : "Unavailable"}
          </button>

          {item.slug && (
            <Link
              to={`/products/${item.slug}`}
              className="mt-3 flex
                items-center justify-center
                gap-2 text-sm font-medium
                text-[#1F483A]
                hover:underline"
            >
              View Product

              <ArrowRight size={14} />
            </Link>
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

    dialog?.showModal();

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="wishlist-dialog-title"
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
        w-[calc(100%-2rem)] max-w-md
        rounded-2xl bg-white p-0
        shadow-2xl backdrop:bg-black/50"
    >
      <div className="p-6">
        <div
          className="flex items-start
            justify-between"
        >
          <div
            className="flex h-12 w-12
              items-center justify-center
              rounded-full bg-red-50
              text-red-600"
          >
            <Trash2 size={22} />
          </div>

          <button
            type="button"
            aria-label="Close confirmation"
            disabled={busy}
            onClick={onClose}
            className="rounded-lg p-2
              text-[#737D76]
              hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <h2
          id="wishlist-dialog-title"
          className="mt-5 text-xl
            font-semibold text-[#1D392F]"
        >
          {title}
        </h2>

        <p
          className="mt-2 text-sm
            leading-6 text-[#737D76]"
        >
          {message}
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onClose}
            className="flex-1 rounded-xl
              border border-[#DCDDD7]
              px-4 py-3 text-sm
              font-medium text-[#1D392F]
              hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="flex flex-1
              items-center justify-center
              gap-2 rounded-xl
              bg-red-600 px-4 py-3
              text-sm font-semibold
              text-white hover:bg-red-700
              disabled:opacity-50"
          >
            {busy && (
              <LoaderCircle
                size={17}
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

// LOADING SKELETON

function WishlistSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading wishlist"
      className="grid grid-cols-1 gap-6
        sm:grid-cols-2 lg:grid-cols-3
        xl:grid-cols-4"
    >
      {Array.from({ length: 4 }).map(
        (_, index) => (
          <div
            key={index}
            className="animate-pulse
              overflow-hidden rounded-2xl
              border border-[#DCDDD7]
              bg-white"
          >
            <div
              className="aspect-[4/3]
                bg-[#E8E5DC]"
            />

            <div className="space-y-4 p-5">
              <div
                className="h-3 w-1/3
                  rounded bg-gray-200"
              />

              <div
                className="h-5 w-3/4
                  rounded bg-gray-200"
              />

              <div
                className="h-5 w-1/2
                  rounded bg-gray-200"
              />

              <div
                className="h-10 w-full
                  rounded-xl bg-gray-200"
              />
            </div>
          </div>
        )
      )}
    </div>
  );
}

// EMPTY WISHLIST

function EmptyWishlist() {
  return (
    <section
      className="flex flex-col items-center
        rounded-3xl border border-[#DCDDD7]
        bg-white px-6 py-20 text-center"
    >
      <div
        className="flex h-24 w-24
          items-center justify-center
          rounded-full bg-[#E8EEE5]"
      >
        <Heart
          size={42}
          strokeWidth={1.4}
          className="text-[#1F483A]"
        />
      </div>

      <h2
        className="mt-6 font-serif
          text-3xl font-semibold
          text-[#1D392F]"
      >
        Your wishlist is empty
      </h2>

      <p
        className="mt-3 max-w-md
          text-sm leading-6
          text-[#737D76]"
      >
        Save your favourite furniture and
        home essentials to find them easily
        whenever you are ready to shop.
      </p>

      <Link
        to="/products"
        className="mt-7 inline-flex
          items-center gap-2 rounded-xl
          bg-[#1F483A] px-6 py-3.5
          text-sm font-semibold text-white
          hover:bg-[#17382D]"
      >
        Explore Products

        <ArrowRight size={17} />
      </Link>
    </section>
  );
}

// MAIN WISHLIST PAGE

export default function Wishlist() {
  const {
    items,
    totalItems,
    availableItems,
    unavailableItems,
    loading,
    syncing,
    online,
    error,
    busyAction,
    isBusy,
    cartBusy,
    refreshWishlist,
    removeFromWishlist,
    clearWishlist,
    moveToCart,
  } = useWishlist();

  const [confirmation, setConfirmation] =
    useState(null);

  const [sort, setSort] =
    useState("newest");

  const disabled =
    loading ||
    isBusy ||
    !online ||
    Boolean(error);

  const sortedItems = [...items].sort(
    (a, b) => {
      if (sort === "oldest") {
        return (
          new Date(a.addedAt) -
          new Date(b.addedAt)
        );
      }

      if (
        sort === "price-asc" ||
        sort === "price-desc"
      ) {
        if (
          a.effectivePrice === null &&
          b.effectivePrice === null
        ) {
          return 0;
        }

        if (a.effectivePrice === null) {
          return 1;
        }

        if (b.effectivePrice === null) {
          return -1;
        }

        return sort === "price-asc"
          ? a.effectivePrice -
              b.effectivePrice
          : b.effectivePrice -
              a.effectivePrice;
      }

      return (
        new Date(b.addedAt) -
        new Date(a.addedAt)
      );
    }
  );

  async function handleConfirmation() {
    if (!confirmation || isBusy) {
      return;
    }

    const success =
      confirmation.type === "clear"
        ? await clearWishlist()
        : await removeFromWishlist(
            confirmation.item.productId
          );

    if (success) {
      setConfirmation(null);
    }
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

          <span className="text-[#1F483A]">
            My Wishlist
          </span>
        </div>

        {/* PAGE HEADER */}

        <div
          className="mb-8 mt-6 flex
            flex-col gap-5
            sm:flex-row sm:items-end
            sm:justify-between"
        >
          <div>
            <div
              className="flex items-center
                gap-3"
            >
              <Heart
                size={30}
                className="text-[#1F483A]"
              />

              <h1
                className="font-serif
                  text-3xl font-semibold
                  text-[#1D392F]
                  sm:text-4xl"
              >
                My Wishlist
              </h1>
            </div>

            <p
              className="mt-3 text-sm
                text-[#737D76]"
            >
              Keep all your favourite
              products in one place.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex
              items-center gap-2 text-sm
              font-semibold text-[#1F483A]
              hover:underline"
          >
            <ArrowLeft size={17} />

            Continue Shopping
          </Link>
        </div>

        {/* OFFLINE WARNING */}

        {!online && (
          <div
            role="alert"
            className="mb-6 flex
              items-center gap-3
              rounded-xl border
              border-amber-200 bg-amber-50
              p-4 text-sm text-amber-800"
          >
            <WifiOff size={20} />

            You are offline. Reconnect to
            update your wishlist.
          </div>
        )}

        {/* SUMMARY CARDS */}

        {!loading && !error && (
          <div
            className="mb-8 grid
              grid-cols-1 gap-3
              sm:grid-cols-3"
          >
            {[
              {
                label: "Saved Products",
                value: totalItems,
                icon: Heart,
              },

              {
                label: "Available Products",
                value: availableItems,
                icon: CheckCircle2,
              },

              {
                label: "Unavailable Products",
                value: unavailableItems,
                icon: Package,
              },
            ].map(
              ({
                label,
                value,
                icon: Icon,
              }) => (
                <div
                  key={label}
                  className="flex
                    items-center gap-4
                    rounded-2xl border
                    border-[#DCDDD7]
                    bg-white p-5"
                >
                  <div
                    className="flex h-12 w-12
                      items-center
                      justify-center
                      rounded-xl
                      bg-[#E8EEE5]
                      text-[#1F483A]"
                  >
                    <Icon size={22} />
                  </div>

                  <div>
                    <p
                      className="text-xs
                        text-[#737D76]"
                    >
                      {label}
                    </p>

                    <p
                      className="mt-1 text-2xl
                        font-bold
                        text-[#1D392F]"
                    >
                      {value}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* ERROR STATE */}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl
              border border-red-200
              bg-red-50 p-6"
          >
            <AlertTriangle
              size={25}
              className="text-red-600"
            />

            <h2
              className="mt-3
                font-semibold text-red-900"
            >
              Unable to synchronize wishlist
            </h2>

            <p
              className="mt-2 text-sm
                text-red-700"
            >
              {error}
            </p>

            <button
              type="button"
              disabled={!online || syncing}
              onClick={() => refreshWishlist()}
              className="mt-4 inline-flex
                items-center gap-2
                rounded-xl border
                border-red-200 bg-white
                px-4 py-2 text-sm
                font-medium text-red-700
                disabled:opacity-50"
            >
              <RefreshCw size={16} />

              Try Again
            </button>
          </div>
        )}

        {/* MAIN CONTENT */}

        {loading ? (
          <WishlistSkeleton />
        ) : !error && items.length === 0 ? (
          <EmptyWishlist />
        ) : items.length > 0 ? (
          <>
            {/* TOOLBAR */}

            <div
              className="mb-6 flex
                flex-col gap-4
                sm:flex-row
                sm:items-center
                sm:justify-between"
            >
              <div
                className="flex items-center
                  gap-3"
              >
                <p
                  className="text-sm
                    font-medium
                    text-[#1D392F]"
                >
                  {totalItems} saved{" "}
                  {totalItems === 1
                    ? "product"
                    : "products"}
                </p>

                <button
                  type="button"
                  aria-label="Refresh wishlist"
                  title="Refresh wishlist"
                  disabled={
                    isBusy ||
                    syncing ||
                    !online
                  }
                  onClick={() =>
                    refreshWishlist({
                      silent: true,
                    })
                  }
                  className="rounded-lg
                    border border-[#DCDDD7]
                    bg-white p-2
                    text-[#737D76]
                    disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={
                      syncing
                        ? "animate-spin"
                        : ""
                    }
                  />
                </button>
              </div>

              <div
                className="flex flex-wrap
                  items-center gap-3"
              >
                <select
                  aria-label="Sort wishlist"
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value)
                  }
                  className="rounded-xl
                    border border-[#DCDDD7]
                    bg-white px-4 py-2.5
                    text-sm text-[#1D392F]
                    outline-none
                    focus:border-[#1F483A]"
                >
                  <option value="newest">
                    Recently Saved
                  </option>

                  <option value="oldest">
                    Oldest Saved
                  </option>

                  <option value="price-asc">
                    Price: Low to High
                  </option>

                  <option value="price-desc">
                    Price: High to Low
                  </option>
                </select>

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
                    rounded-xl border
                    border-red-200
                    bg-white px-4 py-2.5
                    text-sm font-medium
                    text-red-600
                    hover:bg-red-50
                    disabled:opacity-50"
                >
                  <Trash2 size={16} />

                  Clear Wishlist
                </button>
              </div>
            </div>

            {/* PRODUCT GRID */}

            <div
              className="grid grid-cols-1
                gap-6 sm:grid-cols-2
                lg:grid-cols-3
                xl:grid-cols-4"
            >
              {sortedItems.map((item) => (
                <WishlistProductCard
                  key={item.productId}
                  item={item}
                  disabled={disabled}
                  cartBusy={cartBusy}
                  busyAction={busyAction}
                  onRemove={(item) =>
                    setConfirmation({
                      type: "remove",
                      item,
                    })
                  }
                  onMove={moveToCart}
                />
              ))}
            </div>
          </>
        ) : null}

        {/* CONFIRMATION MODAL */}

        {confirmation && (
          <ConfirmationModal
            title={
              confirmation.type === "clear"
                ? "Clear your wishlist?"
                : "Remove saved product?"
            }
            message={
              confirmation.type === "clear"
                ? "Are you sure you want to remove all saved products from your wishlist?"
                : `Are you sure you want to remove ${confirmation.item.name} from your wishlist?`
            }
            confirmLabel={
              confirmation.type === "clear"
                ? "Clear Wishlist"
                : "Remove Product"
            }
            busy={isBusy}
            onClose={() =>
              setConfirmation(null)
            }
            onConfirm={handleConfirmation}
          />
        )}
      </div>
    </main>
  );
}