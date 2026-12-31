import {
  Heart,
  LoaderCircle,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import useAuth from "../../auth/hooks/useAuth";
import useWishlist from "../hooks/useWishlist";

export default function WishlistButton({
  productId,

  variant = "icon",

  disabled = false,

  className = "",
}) {
  const navigate = useNavigate();

  const location = useLocation();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const {
    isWishlisted,
    toggleWishlist,
    loading,
    isBusy,
    busyAction,
    online,
    error,
  } = useWishlist();

  const saved = isWishlisted(productId);

  const busy =
    busyAction?.productId ===
      String(productId) &&
    (
      busyAction.action === "add" ||
      busyAction.action === "remove"
    );

  const isDisabled =
    disabled ||
    !productId ||
    authLoading ||
    Boolean(
      user?.role === "customer" &&
      (
        loading ||
        isBusy ||
        !online ||
        error
      )
    );

  async function handleClick(event) {
    event.preventDefault();

    event.stopPropagation();

    if (isDisabled) {
      return;
    }

    if (!user) {
      toast.error(
        "Please sign in to save products."
      );

      navigate("/login", {
        state: {
          from: location.pathname,
        },
      });

      return;
    }

    if (user.role !== "customer") {
      toast.error(
        "Wishlist is available for customer accounts."
      );

      return;
    }

    await toggleWishlist(productId);
  }

  const label = saved
    ? "Remove from Wishlist"
    : "Add to Wishlist";

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved}
      title={label}
      disabled={isDisabled}
      onClick={handleClick}
      className={`
        inline-flex items-center
        justify-center gap-2
        transition
        disabled:cursor-not-allowed
        disabled:opacity-50

        ${
          variant === "full"
            ? `rounded-xl border px-5 py-3
               text-sm font-semibold
               ${
                 saved
                   ? "border-red-200 bg-red-50 text-red-600"
                   : "border-[#DCDDD7] bg-white text-[#1F483A] hover:bg-[#E8EEE5]"
               }`
            : `h-10 w-10 rounded-full
               bg-white shadow-sm
               ${
                 saved
                   ? "text-red-500 hover:bg-red-50"
                   : "text-[#1F483A] hover:bg-[#E8EEE5]"
               }`
        }

        ${className}
      `}
    >
      {busy ? (
        <LoaderCircle
          size={19}
          className="animate-spin"
        />
      ) : (
        <Heart
          size={19}
          fill={saved ? "currentColor" : "none"}
          strokeWidth={1.8}
        />
      )}

      {variant === "full" && (
        <span>
          {busy
            ? "Updating..."
            : saved
              ? "Saved to Wishlist"
              : "Add to Wishlist"}
        </span>
      )}
    </button>
  );
}