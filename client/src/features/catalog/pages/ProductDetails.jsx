import { Minus, Plus, ArrowLeft, ArrowRight, PackageSearch, ChevronLeft, ChevronRight, Maximize2, X, ShoppingBag, Truck, ShieldCheck, PackageCheck, Check, LoaderCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import toast from "react-hot-toast";
import formatCurrency from "../../../shared/utils/formatCurrency";
import ShopProductCard from "../components/ShopProductCard";
import useCart from "../../cart/hooks/useCart";

import useAuth from "../../auth/hooks/useAuth";
import usePublicProducts from "../hooks/usePublicProducts";
import WishlistButton from "../../wishlist/components/WishlistButton";
import ProductRating from "../../reviews/components/ProductRating";

import useProductReviews from "../../reviews/hooks/useProductReviews";
import useCustomerReviews from "../../reviews/hooks/useCustomerReviews";
import { getPublicProduct } from "../services/productApi";

import ProductReviews from "../../reviews/components/ProductReviews";

export default function ProductDetails() {
  const { id } = useParams();
  const [ratingOverride, setRatingOverride] =
    useState(null);

  const reduceMotion = useReducedMotion();

  const {
    products,
    loading,
    error,
  } = usePublicProducts();

  const product = products.find(
    (item) =>
      item.slug === id ||
      String(item._id) === id
  );

  const reviewState = useProductReviews(
  product?._id
);

const { user } = useAuth();

const customerReviewState =
  useCustomerReviews(
    product?._id,
    {
      onChanged: reviewState.refreshAll,
    }
  );

  // Scroll to the top when the product changes

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [id]);

  // Update browser tab title

  useEffect(() => {
    const previousTitle = document.title;

    document.title = product
      ? `${product.name} | VELORA`
      : "Product Not Found | VELORA";

    return () => {
      document.title = previousTitle;
    };
  }, [product]);

  useEffect(() => {
    if (!product?._id || !product.slug) {
      return undefined;
    }

    const controller = new AbortController();
    const productId = String(product._id);

    async function refreshRating(event) {
      const changedProductId =
        event?.detail?.productId ??
        event?.data?.productId;

      if (
        String(changedProductId) !== productId
      ) {
        return;
      }

      try {
        const response = await getPublicProduct(
          product.slug,
          controller.signal
        );

        setRatingOverride({
          productId,
          averageRating:
            response.product.averageRating,
          reviewCount:
            response.product.reviewCount,
          ratingDistribution:
            response.product.ratingDistribution,
        });
      } catch (refreshError) {
        if (
          refreshError.code !== "ERR_CANCELED" &&
          refreshError.name !== "CanceledError" &&
          refreshError.name !== "AbortError"
        ) {
          console.error(
            "Unable to refresh product rating:",
            refreshError
          );
        }
      }
    }

    const handleCustomEvent = (event) => {
      void refreshRating(event);
    };

    window.addEventListener(
      "velora:review-changed",
      handleCustomEvent
    );

    let channel;

    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel(
          "velora-review-sync"
        );
        channel.onmessage = handleCustomEvent;
      } catch (channelError) {
        console.error(
          "Unable to listen for review updates:",
          channelError
        );
      }
    }

    return () => {
      controller.abort();
      window.removeEventListener(
        "velora:review-changed",
        handleCustomEvent
      );
      channel?.close();
    };
  }, [product?._id, product?.slug]);

  if (loading) {
    return (
      <p
        role="status"
        className="flex min-h-[500px]
          items-center justify-center
          text-sm text-muted"
      >
        Loading product...
      </p>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="flex min-h-[500px]
          flex-col items-center justify-center
          px-6 py-16 text-center"
      >
        <h1 className="font-serif text-3xl
          text-heading">
          Products are unavailable
        </h1>
        <p className="mt-4 max-w-md
          text-sm leading-7 text-muted">
          {error}
        </p>
        <Link
          to="/products"
          className="mt-7 rounded-lg
            bg-primary px-6 py-3
            text-sm font-medium text-white"
        >
          Browse Products
        </Link>
      </section>
    );
  }

  // Handle invalid product IDs

  if (!product) {
    return (
      <section className="flex min-h-[500px]
        flex-col items-center justify-center
        px-6 py-16 text-center">
        <div className="mb-7 flex h-24 w-24
          items-center justify-center
          rounded-full bg-soft-green">
          <PackageSearch
            size={42}
            strokeWidth={1.5}
            className="text-primary"
          />
        </div>

        <h1 className="font-serif text-4xl
          text-heading">
          Product not found
        </h1>

        <p className="mt-5 max-w-md
          text-sm leading-7 text-muted">
          The product you're looking for
          may no longer be available or
          the link may be incorrect.
          Explore our collection to find
          something you'll love.
        </p>

        <div className="mt-8 flex flex-wrap
          justify-center gap-3">
          <Link
            to="/products"
            className="inline-flex items-center
              gap-2 rounded-lg bg-primary
              px-6 py-3 text-sm font-medium
              text-white hover:bg-heading"
          >
            Browse Products
            <ArrowRight size={17} />
          </Link>

          <Link
            to="/shop"
            className="rounded-lg border
              border-primary px-6 py-3
              text-sm font-medium text-primary
              hover:bg-soft-green"
          >
            Back to Shop
          </Link>
        </div>
      </section>
    );
  }

  // Combine basic and detailed product information

  const completeProduct =
    ratingOverride?.productId ===
    String(product._id)
      ? {
          ...product,
          averageRating:
            ratingOverride.averageRating,
          reviewCount:
            ratingOverride.reviewCount,
          ratingDistribution:
            ratingOverride.ratingDistribution,
        }
      : product;

  return (
    <motion.div
      key={id}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
      }}
      className="w-full space-y-10
        lg:space-y-16"
    >

      {/* Back to catalogue */}

      <Link
        to="/products"
        className="inline-flex items-center
          gap-2 text-sm text-muted
          transition-colors hover:text-primary"
      >

        <ArrowLeft size={17} />

        Back to collection

      </Link>

      {/* Main product details */}

      <div className="grid items-start
        gap-8 lg:grid-cols-2
        lg:gap-12 xl:gap-16">

        <ProductGallery
          key={`gallery-${id}`}
          product={completeProduct}
        />

        <ProductInformation
          key={`information-${id}`}
          product={completeProduct}
        />

      </div>

      {/* Additional product information */}

      <ProductDetailsTabs
        key={`tabs-${id}`}
        product={completeProduct}
        reviewState={reviewState}
        customerReviewState={customerReviewState}
        customerId={user?.id || user?._id}
      />

      {/* Related product recommendations */}

      <RelatedProducts
        product={completeProduct}
        products={products}
      />

    </motion.div>
  );
}
function ProductGallery({
  product,
}) {
  const productImages = Array.isArray(
    product.images
  )
    ? product.images
        .map((image) =>
          typeof image === "string"
            ? image
            : image?.url
        )
        .filter(Boolean)
    : [];
  const images = productImages.length
    ? productImages
    : product.image
      ? [product.image]
      : [];

  const [activeIndex, setActiveIndex] =
    useState(0);

  const [zoomOpen, setZoomOpen] =
    useState(false);

  const previousImage = () => {
    setActiveIndex((previous) =>
      previous === 0
        ? images.length - 1
        : previous - 1
    );
  };

  const nextImage = () => {
    setActiveIndex((previous) =>
      previous === images.length - 1
        ? 0
        : previous + 1
    );
  };

  // Close enlarged image using Escape

  useEffect(() => {
    if (!zoomOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setZoomOpen(false);
      }

      if (event.key === "ArrowLeft") {
        setActiveIndex((previous) =>
          previous === 0
            ? images.length - 1
            : previous - 1
        );
      }

      if (event.key === "ArrowRight") {
        setActiveIndex((previous) =>
          previous === images.length - 1
            ? 0
            : previous + 1
        );
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [zoomOpen, images.length]);

  return (
    <div className="min-w-0 space-y-4">

      {/* Main product image */}

      <div className="group relative
        aspect-[4/4.5] overflow-hidden
        rounded-2xl bg-soft-green">

        <img
          src={images[activeIndex]}
          alt={`${product.name} - view ${activeIndex + 1}`}
          className="h-full w-full object-cover
            transition-transform duration-700
            group-hover:scale-105"
        />

        {/* Image enlargement button */}

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          aria-label="Enlarge product image"
          className="absolute right-4 top-4
            flex h-11 w-11 items-center
            justify-center rounded-full
            bg-white/95 text-primary
            shadow-sm transition-colors
            hover:bg-primary hover:text-white"
        >
          <Maximize2 size={19} />
        </button>

        {/* Image navigation */}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousImage}
              aria-label="Previous image"
              className="absolute left-4 top-1/2
                flex h-10 w-10 -translate-y-1/2
                items-center justify-center
                rounded-full bg-white/95
                text-primary shadow-sm"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-4 top-1/2
                flex h-10 w-10 -translate-y-1/2
                items-center justify-center
                rounded-full bg-white/95
                text-primary shadow-sm"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}

        <div className="absolute bottom-4
          left-1/2 -translate-x-1/2
          rounded-full bg-black/50
          px-3 py-1.5 text-xs text-white">

          {activeIndex + 1} / {images.length}

        </div>

      </div>

      {/* Thumbnail images */}

      {images.length > 1 && (

        <div className="flex gap-3
          overflow-x-auto pb-2">

          {images.map((image, index) => (

            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() =>
                setActiveIndex(index)
              }
              aria-label={`View image ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`h-20 w-20 shrink-0
                overflow-hidden rounded-lg
                border-2 p-1 transition-colors
                sm:h-24 sm:w-24
                ${
                  activeIndex === index
                    ? "border-primary"
                    : "border-transparent hover:border-border"
                }`}
            >

              <img
                src={image}
                alt={`${product.name} thumbnail ${index + 1}`}
                className="h-full w-full
                  rounded-md object-cover"
              />

            </button>

          ))}

        </div>

      )}

      {/* Enlarged image overlay */}

      {zoomOpen && (

        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product image"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-[100]
            flex items-center justify-center
            bg-black/90 p-5 sm:p-12"
        >

          <button
            type="button"
            autoFocus
            aria-label="Close enlarged image"
            onClick={() => setZoomOpen(false)}
            className="absolute right-5 top-5
              rounded-full bg-white/10
              p-3 text-white hover:bg-white/20"
          >
            <X size={26} />
          </button>

          <img
            src={images[activeIndex]}
            alt={product.name}
            onClick={(event) =>
              event.stopPropagation()
            }
            className="max-h-[85vh] max-w-full
              rounded-lg object-contain"
          />

        </div>

      )}

    </div>
  );
}
function ProductInformation({
  product,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    addToCart,
    getItemQuantity,
    isBusy,
    busyAction,
    loading: cartLoading,
    error: cartError,
  } = useCart();

  const productId = product._id;
  const quantityInCart =
    getItemQuantity(productId);
  const productStock =
    Number.isInteger(product.stock)
      ? product.stock
      : null;
  const isOutOfStock =
    productStock !== null
      ? productStock <= 0
      : product.isInStock === false ||
        product.stockStatus === "out-of-stock";
  const maxAddQuantity =
    productStock !== null
      ? Math.max(
          0,
          Math.min(productStock, 99) -
            quantityInCart
        )
      : isOutOfStock
        ? 0
        : Math.max(0, 99 - quantityInCart);
  const isAdding =
    busyAction?.action === "add" &&
    String(busyAction?.productId) ===
      String(productId);
  const inStock = !isOutOfStock;

  const colors = Array.isArray(product.colors)
    ? product.colors
    : [];

  const [quantity, setQuantity] =
    useState(1);

  const [selectedColor, setSelectedColor] =
    useState(colors[0]?.name || "");

  const selectedQuantity =
    maxAddQuantity > 0
      ? Math.min(quantity, maxAddQuantity)
      : 1;

  // Calculate product discount

  const hasDiscount =
    (product.effectivePrice ?? product.price) <
    product.price;

  const discount = hasDiscount
    ? Math.round(
        ((product.price -
          (product.effectivePrice ??
            product.price)) /
          product.price) * 100
      )
    : 0;

  async function handleAddToCart() {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "customer") {
      toast.error("Please use a customer account.");
      return;
    }

    if (
      !/^[a-f\d]{24}$/i.test(
        String(productId || "")
      )
    ) {
      toast.error(
        "This product is not available in the catalog."
      );
      return;
    }

    if (isOutOfStock) {
      toast.error("This product is out of stock.");
      return;
    }

    if (
      !Number.isInteger(selectedQuantity) ||
      selectedQuantity < 1 ||
      selectedQuantity > maxAddQuantity
    ) {
      toast.error(
        "Please select an available quantity."
      );
      return;
    }

    const success = await addToCart(
      productId,
      selectedQuantity
    );

    if (success) {
      setQuantity(1);
    }
  }

  return (
    <section className="min-w-0 space-y-6">

      {/* Category and product name */}

      <div>

        <p className="mb-3 text-[11px]
          font-medium uppercase
          tracking-[0.25em] text-muted">
          {product.category?.name || "Furniture"} Collection
        </p>

        <h1 className="font-serif text-3xl
          leading-tight text-heading
          sm:text-4xl xl:text-5xl">
          {product.name}
        </h1>

        <Link
          to={`/products/${product.slug}#product-reviews`}
          className="mt-3 inline-flex rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F483A]"
          aria-label="View product reviews"
        >
          <ProductRating
            averageRating={product.averageRating}
            reviewCount={product.reviewCount}
          />
        </Link>

      </div>

      {/* Product pricing */}

      <div className="flex flex-wrap
        items-center gap-3">

        <span className="text-2xl
          font-semibold text-primary
          sm:text-3xl">
          {formatCurrency(
            product.effectivePrice ?? product.price
          )}
        </span>

        {hasDiscount && (
          <>
            <span className="text-base
              text-muted line-through">
              {formatCurrency(
                product.price
              )}
            </span>

            <span className="rounded-full
              bg-red-50 px-3 py-1.5
              text-xs font-semibold text-red-600">
              Save {discount}%
            </span>
          </>
        )}

      </div>

      {/* Product description */}

      <p className="text-sm leading-7
        text-muted sm:text-base">

        {product.description ||
          "Discover thoughtfully designed furniture for your home."}

      </p>

      {/* Product availability */}

      <div className="flex flex-wrap
        items-center gap-3">

        <span
          className={`h-2.5 w-2.5 rounded-full
            ${
              inStock
                ? "bg-green-600"
                : "bg-red-500"
            }`}
        />

        <span
          className={`text-sm font-medium
            ${
              inStock
                ? "text-green-700"
                : "text-red-600"
            }`}
        >
          {inStock
            ? "In stock"
            : "Out of stock"}
        </span>

        <span className="text-xs text-muted">
          SKU: {product.sku || product.id.toUpperCase()}
        </span>

      </div>

      <div className="border-t border-border" />

      {/* Colour selection */}

      {colors.length > 0 && (

        <div className="space-y-4">

          <p className="text-sm
            font-semibold text-heading">
            Colour:

            <span className="ml-2
              font-normal text-muted">
              {selectedColor}
            </span>

          </p>

          <div className="flex flex-wrap gap-3">

            {colors.map((color) => (

              <button
                key={color.name}
                type="button"
                title={color.name}
                aria-label={`Select ${color.name}`}
                aria-pressed={
                  selectedColor === color.name
                }
                onClick={() =>
                  setSelectedColor(color.name)
                }
                className={`flex h-11 w-11
                  items-center justify-center
                  rounded-full border-2 p-1
                  transition-colors
                  ${
                    selectedColor === color.name
                      ? "border-primary"
                      : "border-border hover:border-primary"
                  }`}
              >

                <span
                  style={{
                    backgroundColor: color.hex,
                  }}
                  className="flex h-full w-full
                    items-center justify-center
                    rounded-full"
                >

                  {selectedColor === color.name && (
                    <Check
                      size={16}
                      className="text-heading"
                    />
                  )}

                </span>

              </button>

            ))}

          </div>

        </div>

      )}

      <div className="mt-6 space-y-4">
  {/* QUANTITY LABEL */}

  <div
    className="flex flex-wrap
      items-center justify-between gap-2"
  >
    <span
      className="text-sm font-semibold
        text-[#1D392F]"
    >
      Quantity
    </span>

    {quantityInCart > 0 && (
      <span
        className="inline-flex items-center
          gap-1.5 text-xs font-medium
          text-[#1F483A]"
      >
        <CheckCircle2 size={15} />

        {quantityInCart} already in cart
      </span>
    )}
  </div>

  {/* QUANTITY SELECTOR */}

  <div
    className="inline-flex items-center
      overflow-hidden rounded-xl
      border border-[#DCDDD7] bg-white"
  >
    <button
      type="button"
      aria-label="Decrease quantity"
      disabled={
        selectedQuantity <= 1 ||
        isBusy ||
        cartLoading ||
        maxAddQuantity === 0
      }
      onClick={() =>
        setQuantity((previous) =>
          Math.max(1, previous - 1)
        )
      }
      className="flex h-12 w-12
        items-center justify-center
        hover:bg-[#E8EEE5]
        disabled:cursor-not-allowed
        disabled:opacity-40"
    >
      <Minus size={18} />
    </button>

    <span
      className="flex h-12 min-w-14
        items-center justify-center
        border-x border-[#DCDDD7]
        font-semibold text-[#1D392F]"
    >
      {selectedQuantity}
    </span>

    <button
      type="button"
      aria-label="Increase quantity"
      disabled={
        selectedQuantity >= maxAddQuantity ||
        isBusy ||
        cartLoading
      }
      onClick={() =>
        setQuantity((previous) =>
          Math.min(
            maxAddQuantity,
            previous + 1
          )
        )
      }
      className="flex h-12 w-12
        items-center justify-center
        hover:bg-[#E8EEE5]
        disabled:cursor-not-allowed
        disabled:opacity-40"
    >
      <Plus size={18} />
    </button>
  </div>

  {/* STOCK INFORMATION */}

  {isOutOfStock ? (
    <p className="text-sm text-red-600">
      This product is currently out of stock.
    </p>
  ) : productStock !== null ? (
    <p className="text-sm text-[#737D76]">
      {productStock} unit(s) available
    </p>
  ) : null}

  {!isOutOfStock &&
    maxAddQuantity === 0 &&
    quantityInCart > 0 && (
      <p
        className="text-sm
          text-amber-700"
      >
        You have reached the available
        quantity for this product.
      </p>
    )}

  {cartError && (
    <p className="text-sm text-red-600">
      {cartError}
    </p>
  )}

  {/* ADD TO CART BUTTON */}

  <button
    type="button"
    disabled={
      isOutOfStock ||
      maxAddQuantity === 0 ||
      isBusy ||
      cartLoading
    }
    onClick={handleAddToCart}
    className="flex w-full items-center
      justify-center gap-3 rounded-xl
      bg-[#1F483A] px-6 py-4
      font-semibold text-white
      transition hover:bg-[#17382D]
      disabled:cursor-not-allowed
      disabled:bg-gray-300
      disabled:text-gray-500"
  >
    {isAdding ? (
      <LoaderCircle
        size={20}
        className="animate-spin"
      />
    ) : (
      <ShoppingBag size={20} />
    )}

    {isAdding
      ? "Adding to Cart..."
      : isOutOfStock
        ? "Out of Stock"
        : maxAddQuantity === 0
          ? "Maximum Quantity Reached"
          : "Add to Cart"}
  </button>

  {quantityInCart > 0 && (
    <button
      type="button"
      onClick={() => navigate("/cart")}
      className="w-full rounded-xl
        border border-[#1F483A]
        px-6 py-3.5 font-semibold
        text-[#1F483A]
        hover:bg-[#E8EEE5]"
    >
      View Shopping Cart
    </button>
  )}
</div>

      {/* Wishlist button */}

      <WishlistButton
        productId={productId}
        variant="full"
        className="w-full"
      />

      {/* Shopping service information */}

      <div className="space-y-5
        border-t border-border pt-6">

        {[
          {
            icon: Truck,
            title: "Islandwide Delivery",
            description:
              "Delivery options across Sri Lanka.",
          },
          {
            icon: ShieldCheck,
            title: "Quality Craftsmanship",
            description:
              "Thoughtfully selected furniture.",
          },
          {
            icon: PackageCheck,
            title: "Careful Packaging",
            description:
              "Prepared with care for your home.",
          },
        ].map((item) => (

          <div
            key={item.title}
            className="flex items-center gap-4"
          >

            <div className="flex h-11 w-11
              shrink-0 items-center justify-center
              rounded-full bg-soft-green">

              <item.icon
                size={21}
                strokeWidth={1.6}
                className="text-primary"
              />

            </div>

            <div>

              <p className="text-sm
                font-medium text-heading">
                {item.title}
              </p>

              <p className="mt-1 text-xs
                text-muted">
                {item.description}
              </p>

            </div>

          </div>

        ))}

      </div>

    </section>
  );
}

const tabs = [
  "Description",
  "Specifications",
  "Delivery",
  "Reviews",
];
function ProductDetailsTabs({
  product,
  reviewState,
  customerReviewState,
  customerId,
}) {
  const [activeTab, setActiveTab] =
    useState("Description");
  const location = useLocation();

  useEffect(() => {
    if (location.hash === "#product-reviews") {
      setActiveTab("Reviews");
    }
  }, [location.hash]);

  useEffect(() => {
    if (
      location.hash !== "#product-reviews" ||
      activeTab !== "Reviews"
    ) {
      return undefined;
    }

    const frame = requestAnimationFrame(() => {
      document
        .getElementById("product-reviews")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });

    return () => cancelAnimationFrame(frame);
  }, [activeTab, location.hash]);

  return (
    <section className="overflow-hidden
      rounded-2xl border border-border
      bg-white">

      {/* Tab navigation */}

      <div className="flex overflow-x-auto
        border-b border-border px-4
        sm:px-8">

        {tabs.map((tab) => (

          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 border-b-2
              px-4 py-5 text-sm font-medium
              transition-colors sm:px-6
              ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-primary"
              }`}
          >
            {tab}
          </button>

        ))}

      </div>

      {/* Tab content */}

      <div className="min-h-[240px]
        p-6 sm:p-10">

        {/* Description */}

        {activeTab === "Description" && (

          <div className="max-w-4xl space-y-4">

            <h2 className="font-serif text-2xl
              text-heading">
              Designed for everyday living.
            </h2>

            <p className="text-sm leading-8
              text-muted sm:text-base">
              {product.description ||
                "Additional product information will be available soon."}
            </p>

          </div>

        )}

        {/* Specifications */}

        {activeTab === "Specifications" && (

          <div className="max-w-4xl">

            <h2 className="mb-6 font-serif
              text-2xl text-heading">
              Product specifications
            </h2>

            {Object.keys(
              product.specifications || {}
            ).length > 0 ? (

              <dl className="overflow-hidden
                rounded-xl border border-border">

                {Object.entries(
                  product.specifications
                ).map(([key, value], index) => (

                  <div
                    key={key}
                    className={`grid grid-cols-2
                      gap-4 px-5 py-4 text-sm
                      ${
                        index % 2 === 0
                          ? "bg-background"
                          : "bg-white"
                      }`}
                  >

                    <dt className="text-muted">
                      {key}
                    </dt>

                    <dd className="break-words
                      font-medium text-heading">
                      {value}
                    </dd>

                  </div>

                ))}

              </dl>

            ) : (

              <p className="text-sm text-muted">
                Specifications are not available yet.
              </p>

            )}

          </div>

        )}

        {/* Delivery */}

        {activeTab === "Delivery" && (

          <div className="space-y-6">

            <h2 className="font-serif text-2xl
              text-heading">
              Delivery information
            </h2>

            <div className="grid gap-4
              md:grid-cols-2">

              <div className="rounded-xl
                bg-background p-5">

                <Truck
                  size={27}
                  className="mb-4 text-primary"
                />

                <h3 className="font-semibold
                  text-heading">
                  Islandwide Delivery
                </h3>

                <p className="mt-3 text-sm
                  leading-7 text-muted">
                  Delivery options and charges
                  will be confirmed during
                  checkout based on your
                  delivery location.
                </p>

              </div>

              <div className="rounded-xl
                bg-background p-5">

                <PackageCheck
                  size={27}
                  className="mb-4 text-primary"
                />

                <h3 className="font-semibold
                  text-heading">
                  Product Handling
                </h3>

                <p className="mt-3 text-sm
                  leading-7 text-muted">
                  Furniture will be prepared
                  and packaged for delivery.
                  Assembly requirements depend
                  on the selected product.
                </p>

              </div>

            </div>

          </div>

        )}

        {/* Reviews */}

        {activeTab === "Reviews" && (
          <section
            id="product-reviews"
            className="scroll-mt-28"
          >
            <ProductReviews
              product={product}
              reviewState={reviewState}
              customerReviewState={customerReviewState}
              customerId={customerId}
            />
          </section>
        )}

      </div>

    </section>
  );
}

function RelatedProducts({
  product,
  products,
}) {
  const relatedProducts = products
    .filter(
      (item) =>
        item._id !== product._id &&
        item.categorySlug === product.categorySlug
    )
    .slice(0, 4);

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <section className="space-y-7">

      <div className="flex flex-wrap
        items-end justify-between gap-4">

        <div>

          <p className="mb-3 text-[11px]
            font-medium uppercase
            tracking-[0.25em] text-muted">
            Complete your space
          </p>

          <h2 className="font-serif text-3xl
            text-heading sm:text-4xl">
            You may also like.
          </h2>

          <p className="mt-3 text-sm
            leading-relaxed text-muted">
            Discover more thoughtfully selected
            pieces from this collection.
          </p>

        </div>

        <Link
          to={`/products?category=${encodeURIComponent(
            product.categorySlug
          )}`}
          className="inline-flex items-center
            gap-2 text-sm font-medium
            text-primary hover:underline"
        >

          View collection

          <ArrowRight size={17} />

        </Link>

      </div>

      <div className="grid grid-cols-1
        gap-5 min-[420px]:grid-cols-2
        lg:grid-cols-3 xl:grid-cols-4">

        {relatedProducts.map((item) => (

          <ShopProductCard
            key={item.id}
            product={item}
          />

        ))}

      </div>

    </section>
  );
}
