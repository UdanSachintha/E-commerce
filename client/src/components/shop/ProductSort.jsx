import { ChevronDown } from "lucide-react";

const sortOptions = [
  { label: "Featured", value: "featured" },
  { label: "Newest Arrivals", value: "newest" },
  { label: "Oldest Arrivals", value: "oldest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Name: A to Z", value: "name-asc" },
  { label: "Name: Z to A", value: "name-desc" },
];

export default function ProductSort({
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