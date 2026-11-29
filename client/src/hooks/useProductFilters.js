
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
      value !== "" &&
      value !== false
  ).length;

  return {
    filters,
    updateFilter,
    updateFilters,
    removeFilter,
    clearFilters,
    activeFilterCount,
  };
}
