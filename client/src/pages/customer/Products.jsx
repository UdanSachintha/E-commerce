
import { useMemo, useState } from "react";

import {
  SearchX,
  RotateCcw,
  SlidersHorizontal,
  X,
  Star,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "framer-motion";





import useProductFilters from
  "../../hooks/useProductFilters";

import filterProducts from
  "../../utils/filterProducts";

import { categories } from
  "../../data/categories";

import { furnitureCategories } from
  "../../data/furnitureCategories";

import {
  ChevronDown,
} from "lucide-react";

import formatCurrency from "../../utils/formatCurrency";

import ShopProductCard from "../../components/common/ShopProductCard";
import usePublicProducts from "../../hooks/usePublicProducts";

export default function Products() {
  const reduceMotion = useReducedMotion();

  const [showMobileFilters, setShowMobileFilters] =
    useState(false);

  const {
    filters,
    updateFilter,
    updateFilters,
    removeFilter,
    clearFilters,
    activeFilterCount,
    minRating,
    setMinRating,
  } = useProductFilters();

  const publicQuery = useMemo(
    () => ({
      ...(minRating > 0
        ? { minRating }
        : {}),
      ...(filters.sort === "rating-high" ||
        filters.sort === "most-reviewed"
        ? { sort: filters.sort }
        : {}),
    }),
    [filters.sort, minRating]
  );

  const {
    products,
    loading,
    error,
  } = usePublicProducts(publicQuery);

  // Filter and sort the product data

  const filteredProducts = useMemo(
    () => filterProducts(products, filters),
    [products, filters]
  );

  const filterProps = {
    filters,
    updateFilter,
    updateFilters,
    clearFilters,
    setMinRating,
  };

  // Reset price inputs when URL prices change

  const priceFilterKey =
    `${filters.minPrice}-${filters.maxPrice}`;

  const category = categories.find(
    (item) => item.slug === filters.category
  );

  const furnitureType = furnitureCategories.find(
    (item) => item.slug === filters.type
  );

  let title = "Explore our collection.";

  let description =
    "Discover thoughtfully designed furniture " +
    "that brings comfort, character and beauty " +
    "into your home.";

  if (category) {
    title = category.name;
    description =
      category.description ||
      `Discover furniture for your ${category.name.toLowerCase()}.`;
  }

  if (furnitureType) {
    title = furnitureType.name;
  }

  if (filters.subcategory) {
    title = filters.subcategory;
  }

  if (filters.collection === "best-sellers") {
    title = "Best Sellers";
    description =
      "Explore featured favourites from our collection.";
  }

  if (filters.collection === "new-arrivals") {
    title = "New Arrivals";
    description =
      "Discover the latest additions to our collection.";
  }

  if (filters.search) {
    title = `Search results for "${filters.search}"`;
    description =
      "Explore products matching your search.";
  }

  return (
    <div className="w-full space-y-8
      md:space-y-10">

      {/* Catalogue heading */}

      <motion.section
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 15 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.5 }}
        className="relative overflow-hidden
          rounded-2xl bg-soft-green
          px-6 py-10 sm:px-10
          md:py-14 lg:px-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute
            -right-24 -top-24 h-80 w-80
            rounded-full border border-primary/10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute
            -bottom-40 right-16 h-96 w-96
            rounded-full border border-primary/10"
        />

        <div className="relative">
          <p className="mb-4 text-[11px]
            font-medium uppercase
            tracking-[0.25em] text-muted">
            The Velora Collection
          </p>

          <h1 className="break-words font-serif
            text-3xl leading-tight text-heading
            sm:text-4xl lg:text-5xl">
            {title}
          </h1>

          <p className="mt-4 max-w-2xl
            text-sm leading-relaxed
            text-muted sm:text-base">
            {description}
          </p>
        </div>
      </motion.section>

      {/* Main catalogue layout */}

      <div className="grid items-start gap-6
        lg:grid-cols-[250px_minmax(0,1fr)]
        xl:grid-cols-[270px_minmax(0,1fr)]
        xl:gap-8">

        {/* Desktop filter sidebar */}

        <div className="hidden lg:block">

          <ProductFilters
            key={priceFilterKey}
            {...filterProps}
          />

        </div>

        {/* Main product content */}

        <section className="min-w-0 space-y-5">

          {/* Toolbar */}

          <div className="flex flex-wrap
            items-center justify-between
            gap-3 border-b border-border pb-5">

            <div
              aria-live="polite"
              className="text-sm text-muted"
            >

              Showing{" "}

              <span className="font-semibold
                text-heading">
                {filteredProducts.length}
              </span>

              {" "}of {products.length} products

            </div>

            <div className="flex flex-wrap
              items-center gap-3">

              {/* Mobile filter toggle */}

              <button
                type="button"
                aria-expanded={showMobileFilters}
                aria-controls="mobile-product-filters"
                onClick={() =>
                  setShowMobileFilters(
                    (previous) => !previous
                  )
                }
                className="flex items-center gap-2
                  rounded-lg border border-border
                  bg-white px-4 py-3
                  text-sm text-primary lg:hidden"
              >

                <SlidersHorizontal size={17} />

                Filters

                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-5
                    items-center justify-center
                    rounded-full bg-primary
                    px-1 text-[10px] text-white">
                    {activeFilterCount}
                  </span>
                )}

              </button>

              {/* Sorting */}

              <ProductSort
                value={filters.sort}
                onChange={(value) =>
                  updateFilter("sort", value)
                }
              />

            </div>

          </div>

          {/* Mobile filter panel */}

          {showMobileFilters && (

            <div
              id="mobile-product-filters"
              className="space-y-3 lg:hidden"
            >

              <ProductFilters
                key={priceFilterKey}
                {...filterProps}
              />

              <button
                type="button"
                onClick={() =>
                  setShowMobileFilters(false)
                }
                className="flex w-full items-center
                  justify-center gap-2 rounded-lg
                  bg-primary py-3 text-sm
                  font-medium text-white"
              >
                <X size={17} />

                Show {filteredProducts.length} products
              </button>

            </div>

          )}

          {/* Selected filter indicators */}

          <ActiveFilters
            filters={filters}
            removeFilter={removeFilter}
            clearFilters={clearFilters}
          />

          {/* Product results */}

          {error ? (
            <p
              role="alert"
              className="rounded-xl border
                border-red-200 bg-red-50
                p-5 text-sm text-red-700"
            >
              {error}
            </p>
          ) : loading ? (
            <p
              role="status"
              className="rounded-xl border
                border-border bg-white
                p-8 text-center text-sm text-muted"
            >
              Loading products...
            </p>
          ) : filteredProducts.length > 0 ? (

            <ProductGrid
              products={filteredProducts}
            />

          ) : (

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
                onClick={clearFilters}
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

          )}

        </section>

      </div>

    </div>
  );
}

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

function ProductFilters({
  filters,
  updateFilter,
  updateFilters,
  clearFilters,
  setMinRating,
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

      <RatingFilter
        value={filters.minRating}
        onChange={setMinRating}
      />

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

const sortOptions = [
  { label: "Featured", value: "featured" },
  { label: "Newest Arrivals", value: "newest" },
  { label: "Oldest Arrivals", value: "oldest" },
  { label: "Highest rated", value: "rating-high" },
  { label: "Most reviewed", value: "most-reviewed" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Name: A to Z", value: "name-asc" },
  { label: "Name: Z to A", value: "name-desc" },
];

function RatingFilter({
  value = 0,
  onChange,
}) {
  const options = [
    { value: 0, label: "All ratings" },
    { value: 5, label: "5 stars" },
    { value: 4, label: "4 stars & above" },
    { value: 3, label: "3 stars & above" },
    { value: 2, label: "2 stars & above" },
    { value: 1, label: "1 star & above" },
  ];

  return (
    <fieldset className="border-b border-[#DCDDD7] pb-5">
      <legend className="mb-4 text-sm font-semibold text-[#1D392F]">
        Customer rating
      </legend>

      <div className="space-y-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2.5"
          >
            <input
              type="radio"
              name="minimum-product-rating"
              checked={Number(value) === option.value}
              onChange={() =>
                onChange(option.value)
              }
              className="h-4 w-4 accent-[#1F483A]"
            />

            {option.value > 0 && (
              <span
                aria-hidden="true"
                className="flex items-center gap-0.5"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={13}
                    className={
                      star <= option.value
                        ? "fill-[#C69B45] text-[#C69B45]"
                        : "fill-gray-100 text-gray-300"
                    }
                  />
                ))}
              </span>
            )}

            <span className="text-xs text-[#737D76]">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function ProductSort({
  value,
  onChange,
}) {
  return (
    <div className="flex items-center gap-3">

      <label
        htmlFor="product-sort"
        className="hidden whitespace-nowrap
          text-sm text-muted sm:block"
      >
        Sort by:
      </label>

      <div className="relative">

        <select
          id="product-sort"
          aria-label="Sort products"
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="cursor-pointer appearance-none
            rounded-lg border border-border
            bg-white py-3 pl-4 pr-10
            text-xs text-heading outline-none
            focus:border-primary sm:text-sm"
        >
          {sortOptions.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none
            absolute right-3 top-1/2
            -translate-y-1/2 text-muted"
        />

      </div>

    </div>
  );
}

function ActiveFilters({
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

  if (filters.minRating > 0) {
    activeFilters.push({
      key: "minRating",
      label: `${filters.minRating} stars & above`,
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

function ProductGrid({
  products,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="grid grid-cols-1
      gap-4 min-[420px]:grid-cols-2
      xl:grid-cols-3 2xl:grid-cols-4
      md:gap-5">

      {products.map((product, index) => (

        <motion.div
          key={product.id}
          layout={!reduceMotion}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 15 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.3,
            delay: reduceMotion
              ? 0
              : Math.min(index * 0.04, 0.2),
          }}
          className="min-w-0 h-full"
        >

          <ShopProductCard
            product={product}
          />

        </motion.div>

      ))}

    </div>
  );
}
