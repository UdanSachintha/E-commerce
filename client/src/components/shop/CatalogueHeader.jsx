
import {
  motion,
  useReducedMotion,
} from "framer-motion";

import { categories } from
  "../../data/categories";

import { furnitureCategories } from
  "../../data/furnitureCategories";

export default function CatalogueHeader({
  filters,
}) {
  const reduceMotion = useReducedMotion();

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
    <motion.section
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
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
  );
}
