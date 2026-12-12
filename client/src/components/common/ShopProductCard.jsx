import {
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ShoppingBag,
  Heart,
  Package,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import toast from "react-hot-toast";

import useCart from "../../hooks/useCart";

import useAuth from "../../hooks/useAuth";

function formatCurrency(value) {
  return `Rs. ${Number(value || 0).toLocaleString(
    "en-LK",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

export default function ShopProductCard({
  product,
  onWishlist,
  isWishlisted = false,
}) {
  const navigate = useNavigate();

  const { user } = useAuth();

  const {
    addToCart,
    getItemQuantity,
    isBusy,
    busyAction,
    loading,
    error,
  } = useCart();

  const [imageFailed, setImageFailed] =
    useState(false);

  const productId =
    product._id || product.id;
  const isPersistedProduct =
    /^[a-f\d]{24}$/i.test(String(productId || ""));

  const productSlug =
    product.slug || productId || "";

  const quantityInCart =
    getItemQuantity(productId);

  const image =
    product.primaryImage ||
    product.images?.find(
      (image) => image.isPrimary
    )?.url ||
    product.images?.[0]?.url ||
    product.image ||
    "";

  const originalPrice =
    Number(product.price);

  const effectivePrice =
    product.effectivePrice ??
    product.salePrice ??
    originalPrice;

  const hasDiscount =
    effectivePrice < originalPrice;

  const discountPercentage =
    originalPrice > 0 && hasDiscount
      ? Math.round(
          ((originalPrice - effectivePrice) /
            originalPrice) *
            100
        )
      : 0;

  const stock =
    Number.isInteger(product.stock)
      ? product.stock
      : null;

  const isOutOfStock =
    stock !== null
      ? stock <= 0
      : product.isInStock === false ||
        product.stockStatus === "out-of-stock";

  const maximumReached =
    quantityInCart >= 99 ||
    (
      stock !== null &&
      quantityInCart >= stock
    );

  const isAdding =
    busyAction?.action === "add" &&
    busyAction?.productId === productId;

  async function handleAddToCart() {
    if (!isPersistedProduct) {
      toast.error(
        "This product is not available in the catalog."
      );

      return;
    }

    if (!user) {
      navigate("/login");

      return;
    }

    if (user.role !== "customer") {
      toast.error(
        "Please use a customer account."
      );

      return;
    }

    if (
      isOutOfStock ||
      maximumReached
    ) {
      return;
    }

    await addToCart(productId, 1);
  }

  function handleWishlist() {
    if (!user) {
      navigate("/login");

      return;
    }

    if (onWishlist) {
      onWishlist(productId);
    } else {
      toast(
        "Wishlist management will be available in the next stage."
      );
    }
  }

  return (
    <article
      className="group flex h-full
        flex-col overflow-hidden
        rounded-2xl border
        border-[#DCDDD7] bg-white
        transition duration-300
        hover:shadow-lg"
    >
      {/* PRODUCT IMAGE */}

      <div
        className="relative aspect-[4/3]
          overflow-hidden bg-[#F0F1EC]"
      >
        <Link
          to={`/products/${productSlug}`}
          className="block h-full w-full"
        >
          {image && !imageFailed ? (
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              onError={() =>
                setImageFailed(true)
              }
              className="h-full w-full
                object-cover transition
                duration-500
                group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full w-full
                items-center justify-center"
            >
              <Package
                size={42}
                className="text-[#A2ABA4]"
              />
            </div>
          )}
        </Link>

        {/* DISCOUNT */}

        {hasDiscount && (
          <span
            className="absolute left-3 top-3
              rounded-full bg-[#1F483A]
              px-3 py-1 text-xs
              font-semibold text-white"
          >
            -{discountPercentage}%
          </span>
        )}

        {/* WISHLIST */}

        <button
          type="button"
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          onClick={handleWishlist}
          className="absolute right-3 top-3
            flex h-9 w-9 items-center
            justify-center rounded-full
            bg-white shadow-sm
            hover:bg-[#E8EEE5]"
        >
          <Heart
            size={18}
            className={
              isWishlisted
                ? "fill-red-500 text-red-500"
                : "text-[#1F483A]"
            }
          />
        </button>

        {/* OUT OF STOCK */}

        {isOutOfStock && (
          <div
            className="absolute inset-x-0
              bottom-0 bg-black/60
              py-2 text-center text-xs
              font-medium text-white"
          >
            Out of Stock
          </div>
        )}
      </div>

      {/* PRODUCT CONTENT */}

      <div
        className="flex flex-1 flex-col
          p-4 sm:p-5"
      >
        <p
          className="text-xs uppercase
            tracking-wider text-[#737D76]"
        >
          {product.category?.name ||
            product.brand ||
            "VELORA"}
        </p>

        <Link
          to={`/products/${productSlug}`}
          className="mt-2 line-clamp-2
            font-semibold text-[#1D392F]
            hover:text-[#1F483A]"
        >
          {product.name}
        </Link>

        <div
          className="mt-3 flex flex-wrap
            items-center gap-2"
        >
          <span
            className="font-bold
              text-[#1F483A]"
          >
            {formatCurrency(effectivePrice)}
          </span>

          {hasDiscount && (
            <span
              className="text-xs
                text-[#737D76] line-through"
            >
              {formatCurrency(originalPrice)}
            </span>
          )}
        </div>

        {quantityInCart > 0 && (
          <div
            className="mt-3 flex
              items-center gap-1.5
              text-xs text-[#1F483A]"
          >
            <CheckCircle2 size={14} />

            {quantityInCart} in your cart
          </div>
        )}

        <div className="mt-auto pt-4">
          <button
            type="button"
            disabled={
              !isPersistedProduct ||
              isOutOfStock ||
              maximumReached ||
              isBusy ||
              loading ||
              Boolean(error)
            }
            onClick={handleAddToCart}
            className="flex w-full
              items-center justify-center
              gap-2 rounded-xl
              bg-[#1F483A] px-3 py-3
              text-sm font-semibold
              text-white transition
              hover:bg-[#17382D]
              disabled:cursor-not-allowed
              disabled:bg-gray-200
              disabled:text-gray-500"
          >
            {isAdding ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <ShoppingBag size={17} />
            )}

            {isAdding
              ? "Adding..."
              : isOutOfStock
                ? "Out of Stock"
                : maximumReached
                  ? "Limit Reached"
                  : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}