
import { Minus, Plus } from "lucide-react";

export default function QuantitySelector({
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
