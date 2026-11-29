
import { useState } from "react";

import {
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  PackageCheck,
  Check,
} from "lucide-react";

import toast from "react-hot-toast";

import QuantitySelector from "./QuantitySelector";

import formatCurrency from
  "../../utils/formatCurrency";

export default function ProductInformation({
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
