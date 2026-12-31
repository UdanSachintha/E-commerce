
const statusStyles = {
  pending: {
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },

  processing: {
    badge: "bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },

  shipping: {
    badge: "bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },

  completed: {
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },

  cancelled: {
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },

  paid: {
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },

  unpaid: {
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },

  refunded: {
    badge: "bg-gray-100 text-gray-600",
    dot: "bg-gray-500",
  },

  failed: {
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },

  "in stock": {
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },

  "low stock": {
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },

  "out of stock": {
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

const defaultStyle = {
  badge: "bg-gray-100 text-gray-600",
  dot: "bg-gray-500",
};

export default function StatusBadge({
  status = "Unknown",
}) {
  const normalizedStatus =
    String(status).trim().toLowerCase();

  const style =
    statusStyles[normalizedStatus] ||
    defaultStyle;

  return (
    <span
      className={`inline-flex items-center
        gap-1.5 whitespace-nowrap
        rounded-full px-2.5 py-1
        text-[11px] font-medium
        ${style.badge}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5
          rounded-full ${style.dot}`}
      />

      {status}
    </span>
  );
}
