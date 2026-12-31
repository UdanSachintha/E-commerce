
import { useSearchParams } from "react-router-dom";

const readPrice = (value) => {
  if (value === null || value.trim() === "") {
    return "";
  }

  const number = Number(value);

  return Number.isFinite(number) && number >= 0
    ? String(number)
    : "";
};

function parseMinRating(value) {
  if (
    typeof value !== "string" ||
    !/^\d(?:\.\d{1,2})?$/.test(value)
  ) {
    return 0;
  }

  const rating = Number(value);

  return (
    Number.isFinite(rating) &&
    rating >= 0 &&
    rating <= 5
  )
    ? rating
    : 0;
}

export default function useProductFilters() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  // Read filters from the URL

  const filters = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    type: searchParams.get("type") || "",
    subcategory:
      searchParams.get("subcategory") || "",
    minPrice: readPrice(
      searchParams.get("minPrice")
    ),
    maxPrice: readPrice(
      searchParams.get("maxPrice")
    ),
    minRating: parseMinRating(
      searchParams.get("minRating")
    ),
    inStock:
      searchParams.get("inStock") === "true",
    collection:
      searchParams.get("collection") || "",
    sort:
      searchParams.get("sort") || "featured",
  };

  // Update multiple filters together

  const updateFilters = (updates) => {
    const params = new URLSearchParams(
      searchParams
    );

    Object.entries(updates).forEach(
      ([key, value]) => {
        if (
          value === "" ||
          value === false ||
          value === null ||
          value === undefined ||
          (key === "sort" && value === "featured")
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      }
    );

    setSearchParams(params);
  };

  // Update a single filter

  const updateFilter = (key, value) => {
    if (key === "category") {
      updateFilters({
        category: value,
        subcategory: "",
      });

      return;
    }

    updateFilters({
      [key]: value,
    });
  };

  const setMinRating = (value) => {
    const rating = parseMinRating(
      String(value)
    );

    setSearchParams((previous) => {
      const next =
        new URLSearchParams(previous);

      if (rating > 0) {
        next.set("minRating", String(rating));
      } else {
        next.delete("minRating");
      }

      next.delete("page");

      return next;
    });
  };

  // Remove a selected filter

  const removeFilter = (key) => {
    updateFilter(key, "");
  };

  // Clear all filters

  const clearFilters = () => {
    setSearchParams({});
  };

  // Count active filters, excluding sorting

  const activeFilterCount = Object.entries(
    filters
  ).filter(
    ([key, value]) =>
      key !== "sort" &&
      key !== "minRating" &&
      value !== "" &&
      value !== false
  ).length + (filters.minRating > 0 ? 1 : 0);

  return {
    filters,
    minRating: filters.minRating,
    setMinRating,
    updateFilter,
    updateFilters,
    removeFilter,
    clearFilters,
    activeFilterCount,
  };
}
