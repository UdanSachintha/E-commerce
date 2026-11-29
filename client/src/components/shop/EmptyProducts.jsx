import { SearchX, RotateCcw } from "lucide-react";

export default function EmptyProducts({
  onClear,
}) {
  return (
    <div className="flex min-h-[400px]
      flex-col items-center justify-center
      rounded-2xl border border-dashed
      border-border bg-white
      px-6 py-12 text-center">

      <div className="mb-6 flex h-20 w-20
        items-center justify-center
        rounded-full bg-soft-green">

        <SearchX
          size={36}
          strokeWidth={1.4}
          className="text-primary"
        />

      </div>

      <h2 className="font-serif text-3xl
        text-heading">
        No products found
      </h2>

      <p className="mt-4 max-w-md
        text-sm leading-relaxed text-muted">
        We couldn't find any products
        matching your selection. Try a
        different search or adjust your
        filters.
      </p>

      <button
        type="button"
        onClick={onClear}
        className="mt-7 inline-flex items-center
          gap-2 rounded-lg bg-primary
          px-6 py-3 text-sm font-medium
          text-white transition-colors
          hover:bg-heading"
      >
        <RotateCcw size={17} />
        Clear all filters
      </button>

    </div>
  );
}