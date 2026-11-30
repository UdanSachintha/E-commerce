
import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  Search,
  SearchX,
  X,
  ArrowUpRight,
} from "lucide-react";

import {
  adminNavigation,
  adminSearchKeywords,
} from "../../data/adminNavigation";

import useClickOutside from
  "../../hooks/useClickOutside";

const navigationItems =
  adminNavigation.flatMap(
    (group) => group.items
  );

export default function AdminSearch({
  open,
  onOpen,
  onClose,
}) {
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] =
    useState(0);

  const keyword = query.trim().toLowerCase();

  const results = navigationItems.filter(
    (item) => {
      const searchableText = [
        item.label,
        item.path,
        adminSearchKeywords[item.path] || "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    }
  );

  function closeSearch() {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }

  useClickOutside(
    containerRef,
    (event) => {
      closeSearch();

      if (event.key === "Escape") {
        triggerRef.current?.focus();
      }
    },
    open
  );

  // Ctrl + K keyboard shortcut

  useEffect(() => {
    function handleShortcut(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        if (
          document.querySelector(
            '[aria-modal="true"]'
          )
        ) {
          return;
        }

        setQuery("");
        setActiveIndex(0);
        onOpen();
      }
    }

    document.addEventListener(
      "keydown",
      handleShortcut
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleShortcut
      );
    };
  }, [onOpen]);

  // Focus search input when opened

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  function selectItem(item) {
    if (!item) return;

    navigate(item.path);
    closeSearch();
    triggerRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (!results.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((previous) =>
        (previous + 1) % results.length
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((previous) =>
        (previous - 1 + results.length) %
        results.length
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();
      selectItem(results[activeIndex]);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative"
    >

      {/* Search trigger */}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (open) {
            closeSearch();
          } else {
            setQuery("");
            setActiveIndex(0);
            onOpen();
          }
        }}
        aria-label="Search admin modules"
        aria-expanded={open}
        className="flex items-center gap-3
          rounded-lg border border-transparent
          p-2.5 text-muted
          transition-colors
          hover:bg-soft-green
          hover:text-primary
          xl:w-[260px]
          xl:border-[#E2E7E2]
          xl:bg-[#F5F6F4]
          xl:px-4"
      >

        <Search
          size={20}
          className="shrink-0"
        />

        <span className="hidden flex-1
          text-left text-sm xl:block">
          Search modules...
        </span>

        <kbd className="hidden rounded
          border border-[#DCE2DC]
          bg-white px-1.5 py-1
          text-[10px] xl:block">
          Ctrl K
        </kbd>

      </button>

      {/* Search dropdown */}

      {open && (
        <div className="admin-popover-enter
          fixed left-3 right-3 top-[80px]
          z-50 overflow-hidden
          rounded-xl border border-[#E2E7E2]
          bg-white shadow-xl
          sm:absolute sm:left-auto
          sm:right-0 sm:top-full
          sm:mt-3 sm:w-[380px]">

          <div className="flex items-center
            gap-3 border-b border-[#E2E7E2]
            px-4 py-3">

            <Search
              size={20}
              className="shrink-0 text-primary"
            />

            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label="Search management modules"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls="admin-search-results"
              aria-activedescendant={
                results.length
                  ? `admin-search-option-${activeIndex}`
                  : undefined
              }
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search management modules..."
              className="min-w-0 flex-1
                bg-transparent py-2 text-sm
                text-heading outline-none
                placeholder:text-muted"
            />

            <button
              type="button"
              onClick={() => {
                closeSearch();
                triggerRef.current?.focus();
              }}
              aria-label="Close search"
              className="rounded-lg p-1.5
                text-muted hover:bg-soft-green"
            >
              <X size={18} />
            </button>

          </div>

          <div className="px-3 py-3">

            <p className="mb-2 px-2
              text-[10px] font-semibold
              uppercase tracking-wider
              text-muted">

              {query.trim()
                ? "Search Results"
                : "Quick Navigation"}

            </p>

            <div
              id="admin-search-results"
              role="listbox"
              className="max-h-[340px]
                overflow-y-auto"
            >

              {results.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.path}
                    id={`admin-search-option-${index}`}
                    role="option"
                    aria-selected={
                      activeIndex === index
                    }
                    onMouseEnter={() =>
                      setActiveIndex(index)
                    }
                    onClick={() =>
                      selectItem(item)
                    }
                    className={`flex cursor-pointer
                      items-center gap-3
                      rounded-lg px-3 py-3
                      transition-colors
                      ${
                        activeIndex === index
                          ? "bg-soft-green"
                          : ""
                      }`}
                  >

                    <div className="flex h-9 w-9
                      shrink-0 items-center
                      justify-center rounded-lg
                      bg-[#F0F4EF] text-primary">

                      <Icon size={18} />

                    </div>

                    <div className="min-w-0 flex-1">

                      <p className="text-sm
                        font-medium text-heading">
                        {item.label}
                      </p>

                      <p className="mt-1 truncate
                        text-xs text-muted">
                        {item.path}
                      </p>

                    </div>

                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-muted"
                    />

                  </div>
                );
              })}

            </div>

            {results.length === 0 && (
              <div className="flex flex-col
                items-center px-4 py-10
                text-center">

                <SearchX
                  size={32}
                  className="text-muted"
                />

                <p className="mt-4 font-medium
                  text-heading">
                  No modules found
                </p>

                <p className="mt-2 text-xs
                  text-muted">
                  Try a different search keyword.
                </p>

              </div>
            )}

          </div>

          <div className="hidden items-center
            gap-4 border-t border-[#E2E7E2]
            bg-[#F8FAF8] px-4 py-3
            text-[11px] text-muted sm:flex">

            <span>↑ ↓ Navigate</span>
            <span>Enter Select</span>
            <span>Esc Close</span>

          </div>

        </div>
      )}

    </div>
  );
}
