
import { useState } from "react";

import {
  Star,
  MessageSquare,
  Clock,
  CheckCircle2,
  Eye,
  Trash2,
} from "lucide-react";

import useAdminManagement from "../../admin/hooks/useAdminManagement";

import {
  getReviews,
  getReviewStats,
  updateReviewStatus,
  deleteReview,
} from "../../admin/services/managementApi";

import {
  PageHeader,
  SummaryCards,
  Filters,
  ManagementTable,
  StatusBadge,
  Modal,
  Field,
  buttonClass,
  secondaryButton,
  inputClass,
  cellClass,
  formatDate,
} from "../../admin/components/ManagementUI";

function RatingStars({ rating }) {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          size={15}
          className={
            value <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-gray-300"
          }
        />
      ))}

      <span className="ml-1 text-xs text-gray-500">
        {rating}.0
      </span>
    </div>
  );
}

function ReviewDetails({
  review,
  management,
  onClose,
}) {
  const [status, setStatus] =
    useState(
      review.status === "approved" ||
        review.status === "rejected"
        ? review.status
        : ""
    );

  const [note, setNote] =
    useState(review.rejectionReason || "");

  async function submit(event) {
    event.preventDefault();

    if (
      !["approved", "rejected"].includes(status)
    ) {
      return;
    }

    const success = await management.execute(() =>
      updateReviewStatus(review._id, {
        status,
        reason: note,
      })
    );

    if (success) onClose();
  }

  return (
    <Modal
      title="Review Details"
      busy={management.busy}
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="rounded-lg bg-[#F5F6F4] p-4">
          <h3 className="font-semibold">
            {review.product?.name || "Deleted product"}
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Reviewed by{" "}
            {review.customer?.fullName || "Unknown customer"}
          </p>

          <div className="mt-3">
            <RatingStars rating={review.rating} />
          </div>
        </div>

        <div>
          <StatusBadge status={review.status} />

          {review.verifiedPurchase && (
            <span className="ml-2 text-xs text-green-700">
              Verified Purchase
            </span>
          )}

          <h3 className="mt-4 font-semibold">
            {review.title}
          </h3>

          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-gray-600">
            {review.comment}
          </p>

          <p className="mt-3 text-xs text-gray-500">
            {formatDate(review.createdAt)}
          </p>
        </div>

        <form
          onSubmit={submit}
          className="space-y-4 border-t pt-5"
        >
          <fieldset
            disabled={management.busy}
            className="space-y-4"
          >
            <Field label="Moderation Status">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={inputClass}
              >
                <option value="" disabled>
                  Choose moderation action
                </option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </Field>

            <Field label="Moderation Note">
              <textarea
                required={status === "rejected"}
                value={note}
                maxLength={500}
                rows={3}
                onChange={(e) => setNote(e.target.value)}
                className={inputClass}
                placeholder="Reason for moderation..."
              />
            </Field>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  !status ||
                  (
                    status === "rejected" &&
                    note.trim().length < 5
                  )
                }
                className={buttonClass}
              >
                {management.busy
                  ? "Saving..."
                  : "Save Changes"}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </Modal>
  );
}

export default function AdminReviews() {
  const management = useAdminManagement(
    getReviews,
    getReviewStats,
    "reviews"
  );

  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const stats = management.stats;

  async function confirmDelete() {
    const success = await management.execute(() =>
      deleteReview(deleting._id)
    );

    if (success) setDeleting(null);
  }

  return (
    <div>
      <PageHeader
        title="Review Management"
        description="Monitor customer feedback and moderate product reviews."
      />

      <SummaryCards cards={[
        {
          label: "Total Reviews",
          value: stats.totalReviews,
          icon: MessageSquare,
        },
        {
          label: "Average Rating",
          value: `${stats.averageRating || 0} / 5`,
          icon: Star,
        },
        {
          label: "Pending Reviews",
          value: stats.pendingReviews,
          icon: Clock,
        },
        {
          label: "Approved Reviews",
          value: stats.approvedReviews,
          icon: CheckCircle2,
        },
      ]} />

      <Filters
        management={management}
        placeholder="Search review, product or customer..."
        options={[
          "pending",
          "approved",
          "rejected",
        ]}
      />

      <ManagementTable
        management={management}
        columns={[
          "Product",
          "Customer",
          "Rating",
          "Review",
          "Date",
          "Status",
          "Actions",
        ]}
      >
        {management.items.map((review) => (
          <tr key={review._id}>
            <td className={cellClass}>
              <p className="font-medium">
                {review.product?.name || "Deleted product"}
              </p>
            </td>

            <td className={cellClass}>
              {review.customer?.fullName || "Unknown"}
            </td>

            <td className={cellClass}>
              <RatingStars rating={review.rating} />
            </td>

            <td className={cellClass}>
              <p className="max-w-52 truncate">
                {review.comment}
              </p>
            </td>

            <td className={cellClass}>
              {formatDate(review.createdAt)}
            </td>

            <td className={cellClass}>
              <StatusBadge status={review.status} />
            </td>

            <td className={cellClass}>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelected(review)}
                  className={secondaryButton}
                  aria-label="View review"
                >
                  <Eye size={17} />
                </button>

                <button
                  disabled={
                    review.status !== "rejected"
                  }
                  onClick={() => setDeleting(review)}
                  className={`${secondaryButton} text-red-600`}
                  aria-label="Delete rejected review"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </ManagementTable>

      {selected && (
        <ReviewDetails
          key={selected._id}
          review={selected}
          management={management}
          onClose={() => setSelected(null)}
        />
      )}

      {deleting && (
        <Modal
          title="Delete Review"
          busy={management.busy}
          onClose={() => setDeleting(null)}
        >
          <p className="text-sm text-gray-600">
            Are you sure you want to permanently
            delete this rejected review?
            This action cannot be undone.
          </p>

          <div className="mt-6 flex justify-end gap-3">
            <button
              disabled={management.busy}
              onClick={() => setDeleting(null)}
              className={secondaryButton}
            >
              Cancel
            </button>

            <button
              disabled={management.busy}
              onClick={confirmDelete}
              className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {management.busy
                ? "Deleting..."
                : "Delete Review"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
