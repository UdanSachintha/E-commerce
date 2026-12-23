import {
  useEffect,
  useRef,
  useState,
  useId,
} from "react";

import { Link } from "react-router-dom";

import {
  Star,
  X,
  BadgeCheck,
  Clock3,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  AlertCircle,
  LoaderCircle,
  MessageSquare,
  Info,
  RefreshCw,
} from "lucide-react";

import {
  REVIEW_LIMITS,
  RATING_LABELS,
  validateReviewForm,
} from "../../hooks/useCustomerReviews";

import StarRating from "./StarRating";

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-lg bg-[#1F483A] px-5 py-3 text-sm " +
  "font-medium text-white transition hover:bg-[#17392D] " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const SECONDARY_BUTTON =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-lg border border-[#DCDDD7] bg-white " +
  "px-4 py-2.5 text-sm font-medium text-[#1F483A] " +
  "transition hover:bg-[#E8EEE5] " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const DANGER_BUTTON =
  "inline-flex items-center justify-center gap-2 " +
  "rounded-lg bg-red-600 px-5 py-3 text-sm " +
  "font-medium text-white transition hover:bg-red-700 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const FIELD_CLASS =
  "w-full rounded-lg border border-[#DCDDD7] " +
  "bg-white px-3.5 py-3 text-sm text-[#1D392F] " +
  "outline-none transition placeholder:text-gray-400 " +
  "focus:border-[#1F483A] focus:ring-2 focus:ring-[#1F483A]/10 " +
  "disabled:bg-gray-50";

// ---------------------------------------------
// DATE FORMATTER
// ---------------------------------------------

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(date);
}

// ---------------------------------------------
// MODERATION STATUS
// ---------------------------------------------

const STATUS_CONFIG = {
  pending: {
    label: "Pending approval",
    icon: Clock3,
    className:
      "bg-amber-50 text-amber-700",
  },

  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "bg-[#E8EEE5] text-[#1F483A]",
  },

  rejected: {
    label: "Rejected",
    icon: XCircle,
    className:
      "bg-red-50 text-red-700",
  },
};

export function ReviewStatusBadge({ status }) {
  const config = STATUS_CONFIG[status];

  if (!config) {
    return (
      <span className="text-xs text-[#737D76]">
        Status unavailable
      </span>
    );
  }

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${config.className}`}
    >
      <Icon size={14} />

      {config.label}
    </span>
  );
}

// ---------------------------------------------
// SHARED NATIVE DIALOG
// ---------------------------------------------

function Modal({
  title,
  children,
  onClose,
  busy = false,
}) {
  const dialogRef = useRef(null);

  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-[#DCDDD7] bg-white p-0 shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between border-b border-[#DCDDD7] px-5 py-4 sm:px-7">
        <h2
          id={titleId}
          className="text-xl font-semibold text-[#1D392F]"
        >
          {title}
        </h2>

        <button
          type="button"
          aria-label="Close review dialog"
          onClick={onClose}
          disabled={busy}
          className="rounded-lg p-2 text-[#737D76] hover:bg-[#F8F7F4] disabled:opacity-40"
        >
          <X size={21} />
        </button>
      </div>

      {children}
    </dialog>
  );
}

// ---------------------------------------------
// INTERACTIVE STAR INPUT
// ---------------------------------------------

function RatingInput({
  value,
  onChange,
  disabled,
  error,
}) {
  const [hovered, setHovered] = useState(0);

  const name = useId();

  const errorId = useId();

  const activeRating = hovered || value;

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={
        error ? errorId : undefined
      }
    >
      <legend className="mb-3 text-sm font-medium text-[#1D392F]">
        Overall rating *
      </legend>

      <div
        className="flex flex-wrap items-center gap-2"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((rating) => (
          <label
            key={rating}
            onMouseEnter={() =>
              setHovered(rating)
            }
            className="cursor-pointer"
          >
            <input
              type="radio"
              name={name}
              value={rating}
              checked={value === rating}
              onChange={() => onChange(rating)}
              aria-label={`${rating} ${
                rating === 1 ? "star" : "stars"
              }`}
              className="peer sr-only"
            />

            <span className="flex rounded-lg p-1 peer-focus-visible:ring-2 peer-focus-visible:ring-[#1F483A]">
              <Star
                size={32}
                strokeWidth={1.5}
                aria-hidden="true"
                className={
                  rating <= activeRating
                    ? "fill-[#C69B45] text-[#C69B45]"
                    : "fill-[#E5E7EB] text-[#D1D5DB]"
                }
              />
            </span>
          </label>
        ))}

        <span className="ml-1 text-sm font-medium text-[#737D76]">
          {RATING_LABELS[activeRating] ||
            "Select a rating"}
        </span>
      </div>

      {error && (
        <p
          id={errorId}
          className="mt-2 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}

// ---------------------------------------------
// FORM ERROR MESSAGE
// ---------------------------------------------

function FormError({ error }) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      <AlertCircle
        size={18}
        className="mt-0.5 shrink-0"
      />

      <div>
        <p>{error.message}</p>

        {error.uncertain && (
          <p className="mt-2 text-xs">
            Check your existing review before
            submitting again.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------
// CREATE AND EDIT REVIEW MODAL
// ---------------------------------------------

export default function ReviewFormModal({
  mode = "create",
  product,
  review,
  busy = false,
  error,
  canSubmit = true,
  onSubmit,
  onClose,
}) {
  const isEdit = mode === "edit";

  const titleId = useId();

  const commentId = useId();

  const submittingRef = useRef(false);

  const [values, setValues] = useState({
    rating: review?.rating || 0,
    title: review?.title || "",
    comment: review?.comment || "",
  });

  const [errors, setErrors] = useState({});

  const [submitting, setSubmitting] =
    useState(false);

  const disabled = busy || submitting;

  function updateField(name, value) {
    setValues((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      submittingRef.current ||
      disabled ||
      !canSubmit
    ) {
      return;
    }

    const validationErrors =
      validateReviewForm(values);

    setErrors(validationErrors);

    if (
      Object.keys(validationErrors).length
    ) {
      return;
    }

    submittingRef.current = true;

    setSubmitting(true);

    try {
      const success = await onSubmit({
        rating: Number(values.rating),
        title: values.title.trim(),
        comment: values.comment.trim(),
      });

      if (success) {
        onClose();
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Modal
      title={
        isEdit
          ? "Edit your review"
          : "Write a review"
      }
      onClose={onClose}
      busy={disabled}
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-6 p-5 sm:p-7"
      >
        {/* PRODUCT INFORMATION */}

        <div className="rounded-xl bg-[#F8F7F4] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#737D76]">
            Reviewing
          </p>

          <p className="mt-1 font-semibold text-[#1D392F]">
            {product?.name}
          </p>

          <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#1F483A]">
            <BadgeCheck size={16} />

            Verified purchase
          </div>
        </div>

        {/* STAR RATING */}

        <RatingInput
          value={values.rating}
          onChange={(rating) =>
            updateField("rating", rating)
          }
          disabled={disabled}
          error={errors.rating}
        />

        {/* REVIEW TITLE */}

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor={titleId}
              className="text-sm font-medium text-[#1D392F]"
            >
              Review title (optional)
            </label>

            <span className="text-xs text-[#737D76]">
              {values.title.length}/
              {REVIEW_LIMITS.titleMax}
            </span>
          </div>

          <input
            id={titleId}
            type="text"
            value={values.title}
            maxLength={REVIEW_LIMITS.titleMax}
            disabled={disabled}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={
              errors.title
                ? `${titleId}-error`
                : undefined
            }
            onChange={(event) =>
              updateField(
                "title",
                event.target.value
              )
            }
            placeholder="Summarize your experience"
            className={`${FIELD_CLASS} ${
              errors.title
                ? "border-red-400"
                : ""
            }`}
          />

          {errors.title && (
            <p
              id={`${titleId}-error`}
              className="mt-2 text-xs text-red-600"
            >
              {errors.title}
            </p>
          )}
        </div>

        {/* REVIEW COMMENT */}

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label
              htmlFor={commentId}
              className="text-sm font-medium text-[#1D392F]"
            >
              Your review *
            </label>

            <span className="text-xs text-[#737D76]">
              {values.comment.length}/
              {REVIEW_LIMITS.commentMax}
            </span>
          </div>

          <textarea
            id={commentId}
            rows={5}
            value={values.comment}
            maxLength={REVIEW_LIMITS.commentMax}
            disabled={disabled}
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={
              errors.comment
                ? `${commentId}-error`
                : undefined
            }
            onChange={(event) =>
              updateField(
                "comment",
                event.target.value
              )
            }
            placeholder="Tell us about the product quality, comfort and your experience..."
            className={`${FIELD_CLASS} resize-y ${
              errors.comment
                ? "border-red-400"
                : ""
            }`}
          />

          {errors.comment ? (
            <p
              id={`${commentId}-error`}
              className="mt-2 text-xs text-red-600"
            >
              {errors.comment}
            </p>
          ) : (
            <p className="mt-2 text-xs text-[#737D76]">
              Minimum 10 characters.
            </p>
          )}
        </div>

        {/* MODERATION INFORMATION */}

        <div className="flex items-start gap-2 rounded-lg bg-[#F8F7F4] p-3">
          <Info
            size={17}
            className="mt-0.5 shrink-0 text-[#737D76]"
          />

          <p className="text-xs leading-6 text-[#737D76]">
            {isEdit
              ? "Updated reviews may require moderation before being published again."
              : "Your review will be published after approval by our moderation team."}
          </p>
        </div>

        <FormError error={error} />

        {!canSubmit && !disabled && (
          <p
            role="status"
            className="text-sm text-[#737D76]"
          >
            Your review eligibility is being
            checked or has changed.
          </p>
        )}

        {/* FORM ACTIONS */}

        <div className="flex flex-col-reverse gap-3 border-t border-[#DCDDD7] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={disabled}
            className={SECONDARY_BUTTON}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={disabled || !canSubmit}
            className={PRIMARY_BUTTON}
          >
            {disabled && (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            )}

            {disabled
              ? "Saving review..."
              : isEdit
                ? "Save changes"
                : "Submit review"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ---------------------------------------------
// DELETE CONFIRMATION
// ---------------------------------------------

export function DeleteReviewModal({
  review,
  busy,
  error,
  canDelete,
  onDelete,
  onClose,
}) {
  const lockRef = useRef(false);

  async function handleDelete() {
    if (
      lockRef.current ||
      busy ||
      !canDelete
    ) {
      return;
    }

    lockRef.current = true;

    try {
      const success = await onDelete();

      if (success) {
        onClose();
      }
    } finally {
      lockRef.current = false;
    }
  }

  return (
    <Modal
      title="Delete review"
      busy={busy}
      onClose={onClose}
    >
      <div className="space-y-5 p-5 sm:p-7">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
          <Trash2
            size={23}
            className="text-red-600"
          />
        </div>

        <p className="text-sm leading-6 text-[#737D76]">
          Are you sure you want to delete your
          review? This action cannot be undone.
        </p>

        <div className="rounded-lg bg-[#F8F7F4] p-4">
          <StarRating
            rating={review.rating}
            size={16}
          />

          {review.title && (
            <p className="mt-2 break-words font-medium text-[#1D392F]">
              {review.title}
            </p>
          )}
        </div>

        <FormError error={error} />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className={SECONDARY_BUTTON}
          >
            Keep review
          </button>

          <button
            type="button"
            disabled={busy || !canDelete}
            onClick={handleDelete}
            className={DANGER_BUTTON}
          >
            {busy ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={16} />
            )}

            {busy
              ? "Deleting..."
              : "Delete review"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ---------------------------------------------
// CUSTOMER'S EXISTING REVIEW
// ---------------------------------------------

function CustomerReviewCard({
  review,
  busy,
  onEdit,
  onDelete,
}) {
  return (
    <article
      aria-label="Your review"
      className="space-y-4 rounded-xl border border-[#DCDDD7] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[#1D392F]">
            Your review
          </h3>

          <p className="mt-1 text-xs text-[#737D76]">
            {formatDate(review.createdAt)}
          </p>
        </div>

        <ReviewStatusBadge
          status={review.status}
        />
      </div>

      <StarRating
        rating={review.rating}
        size={18}
      />

      {review.title && (
        <h4 className="break-words font-semibold text-[#1D392F]">
          {review.title}
        </h4>
      )}

      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#737D76] [overflow-wrap:anywhere]">
        {review.comment}
      </p>

      {review.status === "pending" && (
        <p className="rounded-lg bg-amber-50 p-3 text-xs leading-6 text-amber-700">
          Your review is awaiting approval.
          It is not publicly visible yet.
        </p>
      )}

      {review.status === "approved" && (
        <p className="rounded-lg bg-[#E8EEE5] p-3 text-xs leading-6 text-[#1F483A]">
          Your review has been published.
        </p>
      )}

      {review.status === "rejected" && (
        <div className="rounded-lg bg-red-50 p-3 text-xs leading-6 text-red-700">
          <p className="font-medium">
            Your review was not approved.
          </p>

          {review.rejectionReason && (
            <p className="mt-1 break-words">
              Reason: {review.rejectionReason}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-3 border-t border-[#DCDDD7] pt-4">
        <button
          type="button"
          disabled={busy}
          onClick={onEdit}
          className={SECONDARY_BUTTON}
        >
          <Pencil size={15} />

          Edit review
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onDelete}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          <Trash2 size={15} />

          Delete review
        </button>
      </div>
    </article>
  );
}

// ---------------------------------------------
// CUSTOMER REVIEW MANAGEMENT PANEL
// ---------------------------------------------

export function CustomerReviewPanel({
  product,
  customerReviewState,
}) {
  const {
    authLoading,
    isAuthenticated,
    isCustomer,
    eligibility,
    eligibilityLoading,
    eligibilityError,
    existingReview,
    canWrite,
    busy,
    mutationError,
    submitReview,
    editReview,
    removeReview,
    refreshEligibility,
    clearMutationError,
  } = customerReviewState;

  const [modal, setModal] = useState(null);

  function openModal(mode) {
    clearMutationError();

    setModal({
      mode,
      review: existingReview,
    });
  }

  function closeModal() {
    setModal(null);
  }

  // Keep the form mounted during reconciliation
  // so the customer's unsaved text is preserved.

  const dialog = modal && (
    modal.mode === "delete" ? (
      <DeleteReviewModal
        review={modal.review}
        busy={busy}
        error={mutationError}
        canDelete={
          !eligibilityLoading &&
          existingReview?._id ===
            modal.review?._id
        }
        onDelete={removeReview}
        onClose={closeModal}
      />
    ) : (
      <ReviewFormModal
        mode={modal.mode}
        product={product}
        review={
          modal.mode === "edit"
            ? modal.review
            : null
        }
        busy={busy}
        error={mutationError}
        canSubmit={
          modal.mode === "create"
            ? canWrite
            : !eligibilityLoading &&
              existingReview?._id ===
                modal.review?._id
        }
        onSubmit={
          modal.mode === "create"
            ? submitReview
            : editReview
        }
        onClose={closeModal}
      />
    )
  );

  if (authLoading) {
    return (
      <div className="h-24 animate-pulse rounded-xl bg-[#E8EEE5]" />
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col gap-4 rounded-xl border border-[#DCDDD7] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold text-[#1D392F]">
            Share your experience
          </h3>

          <p className="mt-1 text-sm text-[#737D76]">
            Sign in to review your purchases.
          </p>
        </div>

        <Link
          to="/login"
          className={PRIMARY_BUTTON}
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (!isCustomer) {
    return null;
  }

  return (
    <>
      {eligibilityLoading ? (
        <div
          role="status"
          aria-label="Checking review eligibility"
          className="flex items-center gap-3 rounded-xl border border-[#DCDDD7] bg-white p-5 text-sm text-[#737D76]"
        >
          <LoaderCircle
            size={18}
            className="animate-spin"
          />

          Checking your purchase eligibility...
        </div>
      ) : eligibilityError ? (
        <div className="space-y-3 rounded-xl border border-[#DCDDD7] bg-white p-5">
          <FormError error={eligibilityError} />

          <button
            type="button"
            onClick={refreshEligibility}
            className={SECONDARY_BUTTON}
          >
            <RefreshCw size={15} />

            Check again
          </button>
        </div>
      ) : existingReview ? (
        <CustomerReviewCard
          review={existingReview}
          busy={busy}
          onEdit={() => openModal("edit")}
          onDelete={() => openModal("delete")}
        />
      ) : canWrite ? (
        <div className="flex flex-col gap-4 rounded-xl border border-[#DCDDD7] bg-[#E8EEE5] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#1F483A]">
              <BadgeCheck size={20} />

              <h3 className="font-semibold">
                You purchased this product
              </h3>
            </div>

            <p className="mt-2 text-sm text-[#737D76]">
              Share your experience with other
              VELORA customers.
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => openModal("create")}
            className={PRIMARY_BUTTON}
          >
            <Pencil size={16} />

            Write a review
          </button>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl border border-[#DCDDD7] bg-white p-5">
          <MessageSquare
            size={22}
            className="shrink-0 text-[#737D76]"
          />

          <div>
            <h3 className="font-semibold text-[#1D392F]">
              Verified purchases only
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#737D76]">
              {eligibility?.message ||
                "You can review this product after an eligible order has been delivered."}
            </p>

            <Link
              to="/orders"
              className="mt-3 inline-block text-sm font-medium text-[#1F483A] underline underline-offset-4"
            >
              View my orders
            </Link>
          </div>
        </div>
      )}

      {dialog}
    </>
  );
}

// ORDER ITEM REVIEW ACTIONS

export function OrderItemReviewActions({
  item,
  reviewState,
  onOpen,
}) {
  if (!reviewState.enabled) {
    return null;
  }

  const productId = String(
    item.productId || item.product || ""
  );

  const eligibility =
    reviewState.reviewsByProduct[productId];

  const disabled =
    reviewState.busy ||
    reviewState.refreshing ||
    Boolean(reviewState.error);

  if (reviewState.loading) {
    return (
      <div
        role="status"
        aria-label="Loading review eligibility"
        className="mt-4 h-10 animate-pulse rounded-lg bg-[#E8EEE5]"
      />
    );
  }

  if (!eligibility) {
    return null;
  }

  const review =
    eligibility.existingReview;

  if (review) {
    return (
      <div className="mt-4 flex flex-col gap-4 rounded-xl border border-[#DCDDD7] bg-[#F8F7F4] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StarRating
              rating={review.rating}
              size={16}
            />

            <span className="text-xs font-medium text-[#737D76]">
              Your review
            </span>
          </div>

          <p className="break-words text-sm font-medium text-[#1D392F]">
            {review.title}
          </p>

          <ReviewStatusBadge
            status={review.status}
          />

          {review.status === "rejected" &&
            review.rejectionReason && (
              <p className="break-words text-xs text-red-600">
                {review.rejectionReason}
              </p>
            )}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              onOpen({
                mode: "edit",
                item,
                review,
              })
            }
            className={SECONDARY_BUTTON}
          >
            <Pencil size={15} />

            Edit review
          </button>

          <button
            type="button"
            disabled={disabled}
            aria-label={`Delete review for ${item.name}`}
            onClick={() =>
              onOpen({
                mode: "delete",
                item,
                review,
              })
            }
            className="rounded-lg border border-red-200 p-2.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
    );
  }

  if (eligibility.eligible) {
    return (
      <div className="mt-4 flex flex-col gap-3 rounded-xl bg-[#E8EEE5] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#1F483A]">
            <BadgeCheck size={18} />

            <span className="text-sm font-medium">
              Verified purchase
            </span>
          </div>

          <p className="mt-1 text-xs text-[#737D76]">
            Share your experience with this product.
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            onOpen({
              mode: "create",
              item,
              review: null,
            })
          }
          className={PRIMARY_BUTTON}
        >
          <Star size={16} />

          Write a review
        </button>
      </div>
    );
  }

  return (
    <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#737D76]">
      <Info
        size={15}
        className="mt-0.5 shrink-0"
      />

      {eligibility.message ||
        "This product is not currently eligible for review."}
    </p>
  );
}

// ORDER REVIEW DIALOG

export function OrderReviewDialog({
  modal,
  reviewState,
  onClose,
}) {
  if (!modal) {
    return null;
  }

  const productId = String(
    modal.item.productId ||
      modal.item.product ||
      ""
  );

  const eligibility =
    reviewState.reviewsByProduct[productId];

  const currentReview =
    eligibility?.existingReview;

  const isCurrentReview =
    Boolean(modal.review?._id) &&
    currentReview?._id === modal.review._id;

  const available =
    reviewState.enabled &&
    !reviewState.loading &&
    !reviewState.refreshing &&
    !reviewState.error;

  if (modal.mode === "delete") {
    return (
      <DeleteReviewModal
        review={modal.review}
        busy={reviewState.busy}
        error={reviewState.mutationError}
        canDelete={
          available && isCurrentReview
        }
        onDelete={() =>
          reviewState.removeReview(
            productId,
            modal.review._id
          )
        }
        onClose={onClose}
      />
    );
  }

  const isEdit =
    modal.mode === "edit";

  const canSubmit =
    available &&
    (
      isEdit
        ? isCurrentReview
        : eligibility?.eligible === true &&
          !currentReview
    );

  return (
    <ReviewFormModal
      key={`${productId}:${modal.mode}:${modal.review?._id || "new"}`}
      mode={modal.mode}
      product={{
        _id: productId,
        name: modal.item.name,
      }}
      review={
        isEdit ? modal.review : null
      }
      busy={reviewState.busy}
      error={reviewState.mutationError}
      canSubmit={canSubmit}
      onSubmit={(values) =>
        isEdit
          ? reviewState.editReview(
              productId,
              modal.review._id,
              values
            )
          : reviewState.submitReview(
              productId,
              values
            )
      }
      onClose={onClose}
    />
  );
}
