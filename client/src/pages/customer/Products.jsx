
import { useMemo, useState } from "react";

import {
  SlidersHorizontal,
  X,
} from "lucide-react";

import CatalogueHeader from
  "../../components/shop/CatalogueHeader";

import ProductFilters from
  "../../components/shop/ProductFilters";

import ProductSort from
  "../../components/shop/ProductSort";

import ActiveFilters from
  "../../components/shop/ActiveFilters";

import ProductGrid from
  "../../components/shop/ProductGrid";

import EmptyProducts from
  "../../components/shop/EmptyProducts";

import useProductFilters from
  "../../hooks/useProductFilters";

import filterProducts from
  "../../utils/filterProducts";

import { shopProducts } from
  "../../data/shopProducts";

export default function Products() {
  const [showMobileFilters, setShowMobileFilters] =
    useState(false);

  const {
    filters,
    updateFilter,
    updateFilters,
    removeFilter,
    clearFilters,
    activeFilterCount,
  } = useProductFilters();

  // Filter and sort the product data

  const filteredProducts = useMemo(
    () => filterProducts(shopProducts, filters),
    [filters]
  );

  const filterProps = {
    filters,
    updateFilter,
    updateFilters,
    clearFilters,
  };

  // Reset price inputs when URL prices change

  const priceFilterKey =
    `${filters.minPrice}-${filters.maxPrice}`;

  return (
    <div className="w-full space-y-8
      md:space-y-10">

      {/* Catalogue heading */}

      <CatalogueHeader filters={filters} />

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

              {" "}of {shopProducts.length} products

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

          {filteredProducts.length > 0 ? (

            <ProductGrid
              products={filteredProducts}
            />

          ) : (

            <EmptyProducts
              onClear={clearFilters}
            />

          )}

        </section>

      </div>

    </div>
  );
}
