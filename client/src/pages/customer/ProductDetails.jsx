import { Minus, Plus, ArrowLeft, ArrowRight, PackageSearch, ChevronLeft, ChevronRight, Maximize2, X, ShoppingBag, Heart, Truck, ShieldCheck, PackageCheck, Check, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { shopProducts } from "../../data/shopProducts";
import { productDetails } from "../../data/productDetails";
import toast from "react-hot-toast";
import formatCurrency from "../../utils/formatCurrency";
import ShopProductCard from "../../components/common/ShopProductCard";

function QuantitySelector({
  quantity,
  stock,
  onChange,
}) {
  const decreaseQuantity = () => {
    if (quantity > 1) {
      onChange(quantity - 1);
    }
  };

  const increaseQuantity = () => {
    if (quantity < stock) {
      onChange(quantity + 1);
    }
  };

  return (
    <div className="flex flex-wrap
      items-center gap-4">

      <div className="inline-flex items-center
        overflow-hidden rounded-lg border
        border-border bg-white">

        <button
          type="button"
          onClick={decreaseQuantity}
          disabled={quantity <= 1 || stock <= 0}
          aria-label="Decrease quantity"
          className="flex h-12 w-12
            items-center justify-center
            text-primary hover:bg-soft-green
            disabled:cursor-not-allowed
            disabled:opacity-30"
        >
          <Minus size={18} />
        </button>

        <span
          aria-live="polite"
          className="flex h-12 min-w-12
            items-center justify-center
            border-x border-border
            text-sm font-semibold text-heading"
        >
          {quantity}
        </span>

        <button
          type="button"
          onClick={increaseQuantity}
          disabled={quantity >= stock || stock <= 0}
          aria-label="Increase quantity"
          className="flex h-12 w-12
            items-center justify-center
            text-primary hover:bg-soft-green
            disabled:cursor-not-allowed
            disabled:opacity-30"
        >
          <Plus size={18} />
        </button>

      </div>

      <p className="text-xs text-muted">
        {stock > 0
          ? `${stock} items available`
          : "Currently unavailable"}
      </p>

    </div>
  );
}

export default function ProductDetails() {
  const { id } = useParams();

  const reduceMotion = useReducedMotion();

  // Find the product using its ID

  const product = shopProducts.find(
    (item) => String(item.id) === id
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

  const completeProduct = {
    ...product,
    ...productDetails[product.id],
  };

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
      />

      {/* Related product recommendations */}

      <RelatedProducts
        product={completeProduct}
      />

    </motion.div>
  );
}
function ProductGallery({
  product,
}) {
  const images = product.images?.length
    ? product.images
    : [product.image];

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
  const inStock = product.stock > 0;

  const colors = product.colors || [];

  const [quantity, setQuantity] =
    useState(inStock ? 1 : 0);

  const [selectedColor, setSelectedColor] =
    useState(colors[0]?.name || "");

  // Calculate product discount

  const hasDiscount =
    product.originalPrice > product.price;

  const discount = hasDiscount
    ? Math.round(
        ((product.originalPrice - product.price) /
          product.originalPrice) * 100
      )
    : 0;

  // Calculate subtotal

  const subtotal = product.price * quantity;

  // Temporary cart handler

  const handleAddToCart = () => {
    if (!inStock) {
      toast.error("This product is out of stock.");
      return;
    }

    if (
      quantity < 1 ||
      quantity > product.stock
    ) {
      toast.error("Please select a valid quantity.");
      return;
    }

    if (colors.length > 0 && !selectedColor) {
      toast.error("Please select a colour.");
      return;
    }

    toast("Shopping cart will be available soon.", {
      icon: "🛒",
    });
  };

  // Temporary wishlist handler

  const handleAddToWishlist = () => {
    toast("Wishlist will be available soon.", {
      icon: "♡",
    });
  };

  return (
    <section className="min-w-0 space-y-6">

      {/* Category and product name */}

      <div>

        <p className="mb-3 text-[11px]
          font-medium uppercase
          tracking-[0.25em] text-muted">
          {product.category} Collection
        </p>

        <h1 className="font-serif text-3xl
          leading-tight text-heading
          sm:text-4xl xl:text-5xl">
          {product.name}
        </h1>

      </div>

      {/* Product pricing */}

      <div className="flex flex-wrap
        items-center gap-3">

        <span className="text-2xl
          font-semibold text-primary
          sm:text-3xl">
          {formatCurrency(product.price)}
        </span>

        {hasDiscount && (
          <>
            <span className="text-base
              text-muted line-through">
              {formatCurrency(
                product.originalPrice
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
          SKU: {product.id.toUpperCase()}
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

      {/* Quantity */}

      <div className="space-y-3">

        <h2 className="text-sm font-semibold
          text-heading">
          Quantity
        </h2>

        <QuantitySelector
          quantity={quantity}
          stock={product.stock}
          onChange={setQuantity}
        />

      </div>

      {/* Subtotal */}

      <div className="flex items-center
        justify-between rounded-xl
        bg-soft-green px-5 py-4">

        <span className="text-sm text-muted">
          Subtotal
        </span>

        <span className="text-lg
          font-semibold text-primary">
          {formatCurrency(subtotal)}
        </span>

      </div>

      {/* Add to Cart button */}

      <button
        type="button"
        disabled={!inStock}
        onClick={handleAddToCart}
        className="flex w-full items-center
          justify-center gap-3 rounded-xl
          bg-primary px-6 py-4 text-sm
          font-semibold text-white
          transition-colors hover:bg-heading
          disabled:cursor-not-allowed
          disabled:opacity-50"
      >

        <ShoppingBag size={20} />

        {inStock
          ? "Add to Cart"
          : "Out of Stock"}

      </button>

      {/* Wishlist button */}

      <button
        type="button"
        onClick={handleAddToWishlist}
        className="flex w-full items-center
          justify-center gap-3 rounded-xl
          border border-primary px-6 py-4
          text-sm font-semibold text-primary
          transition-colors hover:bg-soft-green"
      >

        <Heart size={20} />

        Add to Wishlist

      </button>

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
}) {
  const [activeTab, setActiveTab] =
    useState("Description");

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

          <div className="flex flex-col
            items-center justify-center
            py-6 text-center">

            <div className="mb-5 flex
              h-16 w-16 items-center
              justify-center rounded-full
              bg-soft-green">

              <MessageSquare
                size={28}
                className="text-primary"
              />

            </div>

            <h2 className="font-serif text-2xl
              text-heading">
              No reviews yet
            </h2>

            <p className="mt-3 max-w-md
              text-sm leading-7 text-muted">
              Customer reviews and ratings
              will appear here once the
              review feature is available.
            </p>

          </div>

        )}

      </div>

    </section>
  );
}
function RelatedProducts({
  product,
}) {
  const relatedProducts = shopProducts
    .filter(
      (item) =>
        item.id !== product.id &&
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
