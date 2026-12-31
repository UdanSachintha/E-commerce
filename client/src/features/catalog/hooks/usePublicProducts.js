import { useEffect, useState } from "react";

import {
  getAllPublicProducts,
} from "../services/productApi";

function formatSpecifications(product) {
  const dimensions = product.dimensions;
  const dimensionValues = [
    dimensions?.width,
    dimensions?.height,
    dimensions?.depth,
  ].filter(
    (value) =>
      Number.isFinite(value) && value > 0
  );

  const dimensionText = dimensionValues.length
    ? `${dimensionValues.join(" × ")} ${dimensions.unit || "cm"}`
    : "";

  return Object.fromEntries(
    Object.entries({
      Material: product.material,
      Color: product.color,
      Dimensions: dimensionText,
      Weight:
        product.weight === null ||
        product.weight === undefined
          ? ""
          : `${product.weight} kg`,
      "Assembly Required":
        product.assemblyRequired === undefined
          ? ""
          : product.assemblyRequired
            ? "Yes"
            : "No",
      Warranty: product.warranty,
      "Care Instructions": product.careInstructions,
    }).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        value !== ""
    )
  );
}

function formatPublicProduct(product) {
  const images = Array.isArray(product.images)
    ? product.images
    : [];
  const primaryImage =
    product.primaryImage ||
    images.find((image) => image.isPrimary)?.url ||
    images[0]?.url ||
    "";
  const createdAt = new Date(
    product.createdAt
  ).getTime();
  const productAge =
    Date.now() - createdAt;
  const isNew =
    Number.isFinite(createdAt) &&
    productAge >= 0 &&
    productAge <= 30 * 24 * 60 * 60 * 1000;

  return {
    ...product,
    id: String(product._id),
    categorySlug:
      product.category?.slug || product.room || "",
    image: primaryImage,
    isBestSeller: Boolean(product.isFeatured),
    isNew,
    specifications: formatSpecifications(product),
  };
}

export default function usePublicProducts(
  query = {}
) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const queryKey = JSON.stringify(query);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      const params = JSON.parse(queryKey);

      setLoading(true);
      setError("");

      try {
        const response =
          await getAllPublicProducts(
            controller.signal,
            params
          );

        if (!controller.signal.aborted) {
          setProducts(
            response.map(formatPublicProduct)
          );
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load products."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => controller.abort();
  }, [queryKey]);

  return { products, loading, error };
}
