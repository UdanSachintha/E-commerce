
import { useState } from "react";
import { Heart, Star } from "lucide-react";
import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const [isFavourite, setIsFavourite] = useState(false);

  return (
    <article className="group">

      {/* Product image */}
      <div className="relative overflow-hidden
        rounded-lg bg-cream">

        <Link to={`/products/${product.id}`}>

          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="aspect-[1.44] w-full object-cover
              transition-transform duration-500
              group-hover:scale-105"
          />

        </Link>

        {/* Wishlist button */}
        <button
          onClick={() => setIsFavourite(!isFavourite)}
          aria-label={isFavourite
            ? "Remove from wishlist"
            : "Add to wishlist"}
          aria-pressed={isFavourite}
          className="absolute right-3 top-3
            rounded-full p-1 text-primary
            hover:scale-110"
        >
          <Heart
            size={24}
            strokeWidth={1.7}
            fill={isFavourite ? "currentColor" : "none"}
          />
        </button>

      </div>

      {/* Product information */}
      <div className="mt-4">

        <div className="flex items-start
          justify-between gap-3">

          <Link
            to={`/products/${product.id}`}
            className="text-sm font-medium md:text-base
              hover:underline"
          >
            {product.name}
          </Link>

          <span className="font-semibold">
            ${product.price}
          </span>

        </div>

        <p className="mt-2 text-xs text-muted">
          {product.description}
        </p>

        <div className="mt-2 flex items-center
          gap-1 text-xs text-primary">

          <Star size={12} fill="currentColor" />

          <span>{product.rating}</span>

          <span className="ml-1">
            ({product.reviews})
          </span>

        </div>

      </div>

    </article>
  );
}
