
import { X } from "lucide-react";

import { categories } from
  "../../data/categories";

import { furnitureCategories } from
  "../../data/furnitureCategories";

import formatCurrency from
  "../../utils/formatCurrency";

export default function ActiveFilters({
  filters,
  removeFilter,
  clearFilters,
}) {
  const activeFilters = [];

  if (filters.search) {
    activeFilters.push({
      key: "search",
      label: `Search: ${filters.search}`,
    });
  }

  if (filters.category) {
    const category = categories.find(
      (item) => item.slug === filters.category
    );

    activeFilters.push({
      key: "category",
      label:
        category?.name || filters.category,
    });
  }

  if (filters.type) {
    const type = furnitureCategories.find(
      (item) => item.slug === filters.type
    );

    activeFilters.push({
      key: "type",
      label: type?.name || filters.type,
    });
  }

  if (filters.subcategory) {
    activeFilters.push({
      key: "subcategory",
      label: filters.subcategory,
    });
  }

  if (filters.minPrice !== "") {
    activeFilters.push({
      key: "minPrice",
      label: `Min: ${formatCurrency(
        Number(filters.minPrice)
      )}`,
    });
  }

  if (filters.maxPrice !== "") {
    activeFilters.push({
      key: "maxPrice",
      label: `Max: ${formatCurrency(
        Number(filters.maxPrice)
      )}`,
    });
  }

  if (filters.inStock) {
    activeFilters.push({
      key: "inStock",
      label: "In stock",
    });
  }

  if (filters.collection) {
    activeFilters.push({
      key: "collection",
      label:
        filters.collection === "best-sellers"
          ? "Best Sellers"
          : filters.collection === "new-arrivals"
            ? "New Arrivals"
            : filters.collection,
    });
  }

  if (activeFilters.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap
      items-center gap-2">

      {activeFilters.map((item) => (

        <button
          key={item.key}
          type="button"
          onClick={() =>
            removeFilter(item.key)
          }
          aria-label={`Remove ${item.label} filter`}
          className="flex max-w-full items-center
            gap-2 rounded-full bg-soft-green
            px-3 py-2 text-xs font-medium
            text-primary transition-colors
            hover:bg-primary hover:text-white"
        >

          <span className="break-all">
            {item.label}
          </span>

          <X size={14} className="shrink-0" />

        </button>

      ))}

      <button
        type="button"
        onClick={clearFilters}
        className="px-2 py-2 text-xs
          text-muted underline
          hover:text-primary"
      >
        Clear all
      </button>

    </div>
  );
}
