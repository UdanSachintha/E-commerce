
import api from "../../../shared/services/api";

// Get product gallery
export async function getProductImages(
  productId,
  signal
) {
  const response = await api.get(
    `/admin/products/${productId}/images`,
    { signal }
  );

  return response.data;
}

// Upload multiple images
export async function uploadProductImages(
  productId,
  files,
  onProgress,
  signal
) {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("images", file);
  });

  const response = await api.post(
    `/admin/products/${productId}/images`,
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
      timeout: 180000,
      signal,

      onUploadProgress: (event) => {
        if (event.total) {
          onProgress?.(
            Math.min(
              100,
              Math.round(
                (event.loaded * 100) /
                  event.total
              )
            )
          );
        }
      },
    }
  );

  return response.data;
}

// Set primary image
export async function setPrimaryImage(
  productId,
  imageId
) {
  const response = await api.patch(
    `/admin/products/${productId}/images/${imageId}/primary`
  );

  return response.data;
}

// Update alternative text
export async function updateProductImage(
  productId,
  imageId,
  altText
) {
  const response = await api.patch(
    `/admin/products/${productId}/images/${imageId}`,
    { altText }
  );

  return response.data;
}

// Reorder gallery
export async function reorderProductImages(
  productId,
  imageIds
) {
  const response = await api.patch(
    `/admin/products/${productId}/images/reorder`,
    { imageIds }
  );

  return response.data;
}

// Delete image
export async function deleteProductImage(
  productId,
  imageId
) {
  const response = await api.delete(
    `/admin/products/${productId}/images/${imageId}`
  );

  return response.data;
}
