
export function getStockStatus(
  stock,
  threshold = 5
) {
  if (stock <= 0) {
    return "Out of Stock";
  }

  if (stock <= threshold) {
    return "Low Stock";
  }

  return "In Stock";
}

export function getInventorySummary(
  products = []
) {
  return products.reduce(
    (summary, product) => {
      const status = getStockStatus(
        product.stock,
        product.lowStockThreshold
      );

      if (status === "Out of Stock") {
        summary.outOfStock += 1;
      } else if (status === "Low Stock") {
        summary.lowStock += 1;
      } else {
        summary.inStock += 1;
      }

      return summary;
    },
    {
      inStock: 0,
      lowStock: 0,
      outOfStock: 0,
    }
  );
}

export function getAttentionProducts(
  products = []
) {
  return products
    .filter((product) => {
      return (
        getStockStatus(
          product.stock,
          product.lowStockThreshold
        ) !== "In Stock"
      );
    })
    .sort((a, b) => a.stock - b.stock);
}

export function getStockPercentage(
  stock,
  threshold = 5
) {
  if (threshold <= 0) {
    return stock > 0 ? 100 : 0;
  }

  return Math.min(
    100,
    Math.max(0, (stock / threshold) * 100)
  );
}
