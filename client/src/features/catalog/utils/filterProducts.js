
export default function filterProducts(
  products,
  filters
) {
  let result = [...products];
  const normalize = (value) =>
    String(value || "")
      .trim()
      .toLowerCase()
      .replaceAll("-", " ")
      .replaceAll("_", " ");

  // 1. Search products

  if (filters.search) {
    const keyword = filters.search
      .trim()
      .toLowerCase();

    result = result.filter((product) => {
      const searchableText = [
        product.name,
        product.category?.name || product.category,
        product.subcategory,
        product.type,
        ...(Array.isArray(product.tags)
          ? product.tags
          : []),
      ]
        .join(" ")
        .replaceAll("-", " ")
        .toLowerCase();

      return keyword
        .split(/\s+/)
        .every((word) =>
          searchableText.includes(word)
        );
    });
  }

  // 2. Filter by category

  if (filters.category) {
    result = result.filter(
      (product) =>
        product.categorySlug === filters.category ||
        product.category?.slug === filters.category ||
        product.room === filters.category
    );
  }

  // 3. Filter by furniture type

  if (filters.type) {
    result = result.filter(
      (product) => {
        const type = normalize(filters.type);
        const tags = Array.isArray(product.tags)
          ? product.tags
          : [];

        return (
          normalize(product.type) === type ||
          tags.some(
            (tag) => normalize(tag) === type
          )
        );
      }
    );
  }

  // 4. Filter by subcategory

  if (filters.subcategory) {
    result = result.filter(
      (product) => {
        const subcategory =
          normalize(filters.subcategory);
        const tags = Array.isArray(product.tags)
          ? product.tags
          : [];

        return (
          normalize(product.subcategory) ===
            subcategory ||
          tags.some(
            (tag) => normalize(tag) === subcategory
          )
        );
      }
    );
  }

  // 5. Filter by minimum price

  if (filters.minPrice !== "") {
    result = result.filter(
      (product) =>
        (product.effectivePrice ??
          product.salePrice ??
          product.price) >= Number(filters.minPrice)
    );
  }

  // 6. Filter by maximum price

  if (filters.maxPrice !== "") {
    result = result.filter(
      (product) =>
        (product.effectivePrice ??
          product.salePrice ??
          product.price) <= Number(filters.maxPrice)
    );
  }

  // 7. Filter by availability

  if (filters.inStock) {
    result = result.filter(
      (product) => product.stock > 0
        || product.isInStock === true
    );
  }

  // 8. Filter by collection

  if (filters.collection === "best-sellers") {
    result = result.filter(
      (product) => product.isBestSeller
        || product.isFeatured
    );
  }

  if (filters.collection === "new-arrivals") {
    result = result.filter(
      (product) => product.isNew
    );
  }

  // 9. Sort products

  switch (filters.sort) {
    case "price-low":
      result.sort(
        (a, b) =>
          (a.effectivePrice ?? a.salePrice ?? a.price) -
          (b.effectivePrice ?? b.salePrice ?? b.price)
      );
      break;

    case "price-high":
      result.sort(
        (a, b) =>
          (b.effectivePrice ?? b.salePrice ?? b.price) -
          (a.effectivePrice ?? a.salePrice ?? a.price)
      );
      break;

    case "name-asc":
      result.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
      break;

    case "name-desc":
      result.sort((a, b) =>
        b.name.localeCompare(a.name)
      );
      break;

    case "newest":
      result.sort(
        (a, b) =>
          new Date(b.createdAt) -
          new Date(a.createdAt)
      );
      break;

    case "oldest":
      result.sort(
        (a, b) =>
          new Date(a.createdAt) -
          new Date(b.createdAt)
      );
      break;

    default:
      break;
  }

  return result;
}
