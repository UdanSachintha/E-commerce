
import { useRef, useEffect } from "react";

import {
  Search,
  RefreshCw,
  LoaderCircle,
  PackageOpen,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

export const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F483A] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#17392E] disabled:opacity-50";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E7E2] bg-white px-3 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50";

export const inputClass =
  "w-full rounded-lg border border-[#DCDDD7] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1F483A]";

export const cellClass =
  "px-4 py-4 text-sm align-middle";

export function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString(
    "en-LK",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  )}`;
}

export function formatDate(value) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(new Date(value));
}

export function PageHeader({
  title,
  description,
  children,
}) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-[#1D392F] md:text-3xl">
          {title}
        </h1>

        <p className="mt-1 text-sm text-[#737D76]">
          {description}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {children}
      </div>
    </header>
  );
}

export function SummaryCards({ cards }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon }) => (
        <div
          key={label}
          className="rounded-xl border border-[#E2E7E2] bg-white p-4 md:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-[#737D76]">
              {label}
            </p>

            {Icon && (
              <Icon
                size={20}
                className="text-[#1F483A]"
              />
            )}
          </div>

          <p className="mt-4 break-words text-xl font-semibold text-[#1D392F] md:text-2xl">
            {value ?? 0}
          </p>
        </div>
      ))}
    </div>
  );
}

export function Filters({
  management,
  options,
  placeholder = "Search...",
}) {
  return (
    <div className="mb-5 flex flex-wrap gap-3 rounded-xl border border-[#E2E7E2] bg-white p-4">
      <div className="relative min-w-[200px] flex-1">
        <Search
          size={18}
          className="absolute left-3 top-3 text-gray-400"
        />

        <input
          aria-label="Search records"
          value={management.search}
          onChange={(event) =>
            management.setSearch(event.target.value)
          }
          placeholder={placeholder}
          className={`${inputClass} pl-10`}
        />
      </div>

      <select
        aria-label="Filter by status"
        value={management.status}
        onChange={(event) =>
          management.setStatus(event.target.value)
        }
        className={`${inputClass} sm:w-48`}
      >
        <option value="all">All Statuses</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option.replaceAll("-", " ")}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={management.refresh}
        className={secondaryButton}
        aria-label="Refresh records"
      >
        <RefreshCw size={17} />
      </button>
    </div>
  );
}

export function StatusBadge({ status }) {
  const green = [
    "active",
    "in-stock",
    "approved",
    "delivered",
    "paid",
  ];

  const red = [
    "inactive",
    "out-of-stock",
    "rejected",
    "cancelled",
    "failed",
  ];

  const yellow = [
    "pending",
    "low-stock",
  ];

  const style = green.includes(status)
    ? "bg-green-50 text-green-700"
    : red.includes(status)
      ? "bg-red-50 text-red-700"
      : yellow.includes(status)
        ? "bg-amber-50 text-amber-700"
        : "bg-blue-50 text-blue-700";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium capitalize ${style}`}
    >
      {String(status || "unknown").replaceAll("-", " ")}
    </span>
  );
}

export function ManagementTable({
  management,
  columns,
  children,
}) {
  if (management.loading) {
    return (
      <div
        role="status"
        className="flex min-h-64 items-center justify-center gap-3 rounded-xl bg-white"
      >
        <LoaderCircle
          className="animate-spin text-[#1F483A]"
        />

        Loading records...
      </div>
    );
  }

  if (management.error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-8 text-center"
      >
        <AlertCircle className="mx-auto text-red-600" />

        <p className="my-4 text-red-700">
          {management.error}
        </p>

        <button
          onClick={management.refresh}
          className={buttonClass}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!management.items.length) {
    return (
      <div className="rounded-xl border bg-white p-14 text-center">
        <PackageOpen
          size={40}
          className="mx-auto text-gray-400"
        />

        <h3 className="mt-4 font-semibold">
          No records found
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Records will appear here when available.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E7E2] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left">
          <thead className="bg-[#F5F6F4]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  className="px-4 py-3 text-xs font-semibold uppercase text-gray-500"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {children}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
        <p className="text-sm text-gray-500">
          {management.pagination.total} records
        </p>

        <div className="flex items-center gap-3">
          <button
            aria-label="Previous page"
            disabled={management.page <= 1}
            onClick={() =>
              management.setPage(
                management.page - 1
              )
            }
            className={secondaryButton}
          >
            <ChevronLeft size={17} />
          </button>

          <span className="text-sm">
            {management.page} /{" "}
            {management.pagination.totalPages}
          </span>

          <button
            aria-label="Next page"
            disabled={
              management.page >=
              management.pagination.totalPages
            }
            onClick={() =>
              management.setPage(
                management.page + 1
              )
            }
            className={secondaryButton}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Modal({
  title,
  onClose,
  busy = false,
  children,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
      aria-label={title}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b bg-white p-5">
        <h2 className="text-lg font-semibold text-[#1D392F]">
          {title}
        </h2>

        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Close dialog"
          className="rounded-full p-2 hover:bg-gray-100 disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-5">
        {children}
      </div>
    </dialog>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-gray-700">
        {label}
      </span>

      {children}
    </label>
  );
}
