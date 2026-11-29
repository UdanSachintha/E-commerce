
import { useEffect, useState } from "react";

import {
  useNavigate,
  useLocation,
} from "react-router-dom";

import { Search, X } from "lucide-react";

export default function ShopSearchBar({
  onSearch,
  className = "",
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(
      location.search
    );

    setSearchTerm(
      location.pathname === "/products"
        ? params.get("search") || ""
        : ""
    );
  }, [location.pathname, location.search]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const keyword = searchTerm.trim();

    if (!keyword) return;

    navigate(
      `/products?search=${encodeURIComponent(keyword)}`
    );

    onSearch?.();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`flex w-full items-center
        gap-3 rounded-full border border-border
        bg-background p-1.5 pl-4
        transition-all duration-200
        focus-within:border-primary
        focus-within:ring-4
        focus-within:ring-primary/5
        ${className}`}
    >
      <Search
        size={21}
        strokeWidth={1.6}
        className="shrink-0 text-muted"
      />

      <input
        type="search"
        aria-label="Search products"
        placeholder="Find your perfect piece..."
        value={searchTerm}
        onChange={(event) =>
          setSearchTerm(event.target.value)
        }
        className="min-w-0 flex-1 bg-transparent
          py-2 text-sm text-heading outline-none
          placeholder:text-muted
          [&::-webkit-search-cancel-button]:hidden"
      />

      {searchTerm && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setSearchTerm("")}
          className="rounded-full p-1
            text-muted hover:text-primary"
        >
          <X size={17} />
        </button>
      )}

      <button
        type="submit"
        disabled={!searchTerm.trim()}
        aria-label="Search"
        className="flex shrink-0 items-center
          justify-center gap-2 rounded-full
          bg-primary px-4 py-2.5
          text-sm font-medium text-white
          transition-colors hover:bg-heading
          disabled:opacity-60 sm:px-5"
      >
        <Search size={17} />

        <span className="hidden sm:inline">
          Search
        </span>
      </button>
    </form>
  );
}
