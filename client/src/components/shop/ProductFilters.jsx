
import { useState } from "react";

import {
  ChevronDown,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import { categories } from
  "../../data/categories";

import { furnitureCategories } from
  "../../data/furnitureCategories";

function FilterSection({
  title,
  children,
  defaultOpen = true,
}) {
  const [open, setOpen] =
    useState(defaultOpen);

  return (
    <div className="border-b border-border py-5">

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center
          justify-between text-left
          text-sm font-semibold text-heading"
      >
        {title}

        <ChevronDown
          size={17}
          className={`transition-transform
            ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          {children}
        </div>
      )}

    </div>
  );
}

function FilterOption({
  label,
  name,
  checked,
  onChange,
}) {
  return (
    <label className="flex cursor-pointer
      items-center gap-3 text-sm
      text-muted hover:text-primary">

      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 shrink-0
          accent-primary"
      />

      <span>{label}</span>

    </label>
  );
}

export default function ProductFilters({
  filters,
  updateFilter,
  updateFilters,
  clearFilters,
}) {
  const [minPrice, setMinPrice] =
    useState(filters.minPrice);

  const [maxPrice, setMaxPrice] =
    useState(filters.maxPrice);

  const [priceError, setPriceError] =
    useState("");

  const selectedCategory = categories.find(
    (category) =>
      category.slug === filters.category
  );

  const applyPriceFilter = (event) => {
    event.preventDefault();

    const min =
      minPrice === "" ? 0 : Number(minPrice);

    const max =
      maxPrice === ""
        ? Infinity
        : Number(maxPrice);

    if (
      !Number.isFinite(min) ||
      (maxPrice !== "" &&
        !Number.isFinite(max)) ||
      min < 0 ||
      max < 0 ||
      min > max
    ) {
      setPriceError(
        "Please enter a valid price range."
      );

      return;
    }

    setPriceError("");

    updateFilters({
      minPrice,
      maxPrice,
    });
  };

  const handleClear = () => {
    setMinPrice("");
    setMaxPrice("");
    setPriceError("");
    clearFilters();
  };

  return (
    <aside
      aria-label="Product filters"
      className="rounded-xl border
        border-border bg-white p-5"
    >

      {/* Filter heading */}

      <div className="flex items-center
        justify-between gap-3">

        <div className="flex items-center gap-2">

          <SlidersHorizontal
            size={19}
            className="text-primary"
          />

          <h2 className="font-semibold
            text-heading">
            Filters
          </h2>

        </div>

        <button
          type="button"
          onClick={handleClear}
          className="flex items-center gap-1
            text-xs text-muted
            hover:text-primary"
        >
          <RotateCcw size={13} />
          Reset
        </button>

      </div>

      {/* Category filter */}

      <FilterSection title="Category">

        <FilterOption
          name="category"
          label="All categories"
          checked={!filters.category}
          onChange={() =>
            updateFilter("category", "")
          }
        />

        {categories.map((category) => (

          <FilterOption
            key={category.slug}
            name="category"
            label={category.name}
            checked={
              filters.category === category.slug
            }
            onChange={() =>
              updateFilter(
                "category",
                category.slug
              )
            }
          />

        ))}

      </FilterSection>

      {/* Subcategory filter */}

      {selectedCategory && (

        <FilterSection title="Subcategory">

          <FilterOption
            name="subcategory"
            label="All subcategories"
            checked={!filters.subcategory}
            onChange={() =>
              updateFilter("subcategory", "")
            }
          />

          {selectedCategory.items.map((item) => (

            <FilterOption
              key={item}
              name="subcategory"
              label={item}
              checked={
                filters.subcategory === item
              }
              onChange={() =>
                updateFilter(
                  "subcategory",
                  item
                )
              }
            />

          ))}

        </FilterSection>

      )}

      {/* Furniture type */}

      <FilterSection title="Furniture Type">

        <FilterOption
          name="type"
          label="All types"
          checked={!filters.type}
          onChange={() =>
            updateFilter("type", "")
          }
        />

        {furnitureCategories.map((item) => (

          <FilterOption
            key={item.slug}
            name="type"
            label={item.name}
            checked={filters.type === item.slug}
            onChange={() =>
              updateFilter("type", item.slug)
            }
          />

        ))}

      </FilterSection>

      {/* Price range */}

      <FilterSection title="Price Range">

        <form
          onSubmit={applyPriceFilter}
          className="space-y-3"
        >

          <div className="grid grid-cols-2 gap-2">

            <label className="min-w-0">

              <span className="mb-2 block
                text-xs text-muted">
                Min (Rs.)
              </span>

              <input
                type="number"
                min="0"
                step="any"
                placeholder="0"
                value={minPrice}
                onChange={(event) =>
                  setMinPrice(event.target.value)
                }
                className="w-full rounded-lg
                  border border-border
                  px-3 py-3 text-sm
                  outline-none
                  focus:border-primary"
              />

            </label>

            <label className="min-w-0">

              <span className="mb-2 block
                text-xs text-muted">
                Max (Rs.)
              </span>

              <input
                type="number"
                min="0"
                step="any"
                placeholder="Any"
                value={maxPrice}
                onChange={(event) =>
                  setMaxPrice(event.target.value)
                }
                className="w-full rounded-lg
                  border border-border
                  px-3 py-3 text-sm
                  outline-none
                  focus:border-primary"
              />

            </label>

          </div>

          {priceError && (
            <p
              role="alert"
              className="text-xs text-red-600"
            >
              {priceError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg
              bg-primary py-3 text-xs
              font-medium text-white
              transition-colors
              hover:bg-heading"
          >
            Apply price range
          </button>

        </form>

      </FilterSection>

      {/* Availability */}

      <FilterSection title="Availability">

        <label className="flex cursor-pointer
          items-center gap-3 text-sm
          text-muted">

          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(event) =>
              updateFilter(
                "inStock",
                event.target.checked
              )
            }
            className="h-4 w-4 accent-primary"
          />

          In stock only

        </label>

      </FilterSection>

      {/* Collections */}

      <FilterSection title="Collections">

        {[
          { label: "All collections", value: "" },
          {
            label: "New Arrivals",
            value: "new-arrivals",
          },
          {
            label: "Best Sellers",
            value: "best-sellers",
          },
        ].map((item) => (

          <FilterOption
            key={item.label}
            name="collection"
            label={item.label}
            checked={
              filters.collection === item.value
            }
            onChange={() =>
              updateFilter(
                "collection",
                item.value
              )
            }
          />

        ))}

      </FilterSection>

      <button
        type="button"
        onClick={handleClear}
        className="mt-5 w-full rounded-lg
          border border-primary py-3
          text-sm font-medium text-primary
          transition-colors
          hover:bg-soft-green"
      >
        Clear all filters
      </button>

    </aside>
  );
}
