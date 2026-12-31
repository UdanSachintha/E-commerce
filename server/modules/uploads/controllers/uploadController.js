
import Product from "../../catalog/models/Product.js";

import {
  cloudinaryConfig,
} from "../../../config/cloudinary.js";

import {
  createImagePublicId,
  uploadImageToCloudinary,
  deleteImageFromCloudinary,
  cleanupUploadedImages,
} from "../utils/cloudinaryImages.js";


// ==========================================
// CUSTOM ERROR
// ==========================================

class GalleryError extends Error {
  constructor(message, statusCode = 400) {
    super(message);

    this.name = "GalleryError";

    this.statusCode = statusCode;
  }
}


// ==========================================
// HELPER FUNCTIONS
// ==========================================

async function findProduct(productId) {
  const product =
    await Product.findById(productId);

  if (!product) {
    throw new GalleryError(
      "Product not found.",
      404
    );
  }

  return product;
}


function findImage(product, imageId) {
  const image = product.images.id(imageId);

  if (!image) {
    throw new GalleryError(
      "Product image not found.",
      404
    );
  }

  return image;
}


function normalizePrimaryImage(product) {
  if (!product.images.length) {
    return;
  }

  const primaryIndex =
    product.images.findIndex(
      (image) => image.isPrimary
    );

  const selectedIndex =
    primaryIndex === -1
      ? 0
      : primaryIndex;

  product.images.forEach(
    (image, index) => {
      image.isPrimary =
        index === selectedIndex;
    }
  );
}


function formatImages(product) {
  return product.images.map((image) => ({
    _id: image._id.toString(),

    url: image.url,

    publicId: image.publicId || "",

    altText: image.altText || "",

    isPrimary: image.isPrimary,
  }));
}


function sendGallery(
  res,
  product,
  message,
  statusCode = 200,
  additionalData = {}
) {
  return res.status(statusCode).json({
    success: true,

    message,

    productId: product._id.toString(),

    count: product.images.length,

    maxImages: cloudinaryConfig.maxImages,

    remainingSlots:
      cloudinaryConfig.maxImages -
      product.images.length,

    images: formatImages(product),

    ...additionalData,
  });
}


function handleControllerError(
  error,
  res,
  next
) {
  if (error instanceof GalleryError) {
    return res.status(
      error.statusCode
    ).json({
      success: false,

      message: error.message,
    });
  }

  if (error.name === "VersionError") {
    return res.status(409).json({
      success: false,

      message:
        "The product was modified by another request. Refresh and try again.",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,

      message: "Image validation failed.",

      errors: Object.values(
        error.errors
      ).map((item) => ({
        field: item.path,

        message: item.message,
      })),
    });
  }

  return next(error);
}


// ==========================================
// CHECK PRODUCT BEFORE ACCEPTING FILES
// ==========================================

export async function checkProductImageCapacity(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    if (
      product.images.length >=
      cloudinaryConfig.maxImages
    ) {
      throw new GalleryError(
        "This product already contains 8 images. Remove an image before uploading another.",
        409
      );
    }

    next();

  } catch (error) {
    return handleControllerError(
      error,
      res,
      next
    );
  }
}


// ==========================================
// GET PRODUCT IMAGES
// GET /admin/products/:id/images
// ==========================================

export async function getProductImages(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    return sendGallery(
      res,
      product,
      "Product images retrieved successfully."
    );

  } catch (error) {
    return handleControllerError(
      error,
      res,
      next
    );
  }
}


// ==========================================
// UPLOAD PRODUCT IMAGES
// POST /admin/products/:id/images
// ==========================================

export async function uploadProductImagesController(
  req,
  res,
  next
) {
  const attemptedPublicIds = [];

  let saveAttempted = false;

  let databaseSaved = false;

  try {
    const product = await findProduct(
      req.params.id
    );

    const processedImages =
      req.processedImages;

    if (
      !Array.isArray(processedImages) ||
      processedImages.length === 0
    ) {
      throw new GalleryError(
        "Please provide at least one image."
      );
    }

    const availableSlots =
      cloudinaryConfig.maxImages -
      product.images.length;

    if (
      processedImages.length >
      availableSlots
    ) {
      throw new GalleryError(
        `You can upload only ${availableSlots} more image(s).`,
        409
      );
    }

    const uploadedImages = [];

    // Upload images sequentially.
    for (const image of processedImages) {
      const publicId =
        createImagePublicId(
          product._id.toString()
        );

      // Track IDs before uploading so
      // partially failed uploads can be cleaned.
      attemptedPublicIds.push(publicId);

      let result;

      try {
        result =
          await uploadImageToCloudinary(
            image.buffer,
            publicId
          );
      } catch (error) {
        console.error(
          "Cloudinary upload failed:",
          error.message
        );

        throw new GalleryError(
          "Image storage is temporarily unavailable. Please try again.",
          502
        );
      }

      uploadedImages.push({
        url: result.secure_url,

        publicId: result.public_id,

        altText: product.name.slice(0, 150),

        isPrimary: false,
      });

      delete image.buffer;
    }

    // Attach image metadata to the product.
    product.images.push(
      ...uploadedImages
    );

    normalizePrimaryImage(product);

    // Validate before attempting a DB write.
    await product.validate();

    saveAttempted = true;

    await product.save();

    databaseSaved = true;

    return sendGallery(
      res,

      product,

      `${uploadedImages.length} image(s) uploaded successfully.`,

      201
    );

  } catch (error) {
    if (
      !databaseSaved &&
      attemptedPublicIds.length > 0
    ) {
      let cleanupIds = attemptedPublicIds;

      // A database/network failure can leave
      // the final write result uncertain.
      if (saveAttempted) {
        try {
          const persistedProduct =
            await Product.findById(
              req.params.id
            )
              .select("images")
              .read("primary")
              .lean();

          const referencedIds = new Set(
            (persistedProduct?.images || [])
              .map((image) => image.publicId)
          );

          cleanupIds =
            attemptedPublicIds.filter(
              (publicId) =>
                !referencedIds.has(publicId)
            );

        } catch (verificationError) {
          // Do not delete potentially referenced
          // assets when the DB cannot be checked.
          cleanupIds = [];

          console.error(
            "Image reconciliation required:",
            attemptedPublicIds
          );
        }
      }

      await cleanupUploadedImages(
        cleanupIds
      );
    }

    return handleControllerError(
      error,
      res,
      next
    );

  } finally {
    delete req.processedImages;
  }
}


// ==========================================
// SET PRIMARY IMAGE
// PATCH /admin/products/:id/images/:imageId/primary
// ==========================================

export async function setPrimaryImage(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    const selectedImage = findImage(
      product,
      req.params.imageId
    );

    product.images.forEach((image) => {
      image.isPrimary = image._id.equals(
        selectedImage._id
      );
    });

    await product.save();

    return sendGallery(
      res,

      product,

      "Primary image updated successfully."
    );

  } catch (error) {
    return handleControllerError(
      error,
      res,
      next
    );
  }
}


// ==========================================
// UPDATE IMAGE ALT TEXT
// PATCH /admin/products/:id/images/:imageId
// ==========================================

export async function updateProductImage(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    const image = findImage(
      product,
      req.params.imageId
    );

    image.altText =
      req.body.altText.trim();

    await product.save();

    return sendGallery(
      res,

      product,

      "Image alternative text updated successfully."
    );

  } catch (error) {
    return handleControllerError(
      error,
      res,
      next
    );
  }
}


// ==========================================
// REORDER PRODUCT IMAGES
// PATCH /admin/products/:id/images/reorder
// ==========================================

export async function reorderProductImages(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    const requestedIds =
      req.body.imageIds.map(
        (id) => id.toLowerCase()
      );

    const existingImages = new Map(
      product.images.map((image) => [
        image._id.toString(),

        image.toObject(),
      ])
    );

    if (
      requestedIds.length !==
      product.images.length
    ) {
      throw new GalleryError(
        "All existing image IDs must be included."
      );
    }

    if (
      !requestedIds.every(
        (id) => existingImages.has(id)
      )
    ) {
      throw new GalleryError(
        "One or more images do not belong to this product."
      );
    }

    product.images = requestedIds.map(
      (id) => existingImages.get(id)
    );

    // Reordering does not change
    // the selected primary image.
    normalizePrimaryImage(product);

    await product.save();

    return sendGallery(
      res,

      product,

      "Image gallery reordered successfully."
    );

  } catch (error) {
    return handleControllerError(
      error,
      res,
      next
    );
  }
}


// ==========================================
// DELETE PRODUCT IMAGE
// DELETE /admin/products/:id/images/:imageId
// ==========================================

export async function deleteProductImage(
  req,
  res,
  next
) {
  try {
    const product = await findProduct(
      req.params.id
    );

    const image = findImage(
      product,
      req.params.imageId
    );

    const publicId = image.publicId;

    // Remove metadata from MongoDB first.
    product.images.pull(image._id);

    // Select another primary image if needed.
    normalizePrimaryImage(product);

    await product.save();

    // Remove the actual Cloudinary asset
    // only after the database save succeeds.
    let cleanupPending = false;

    if (publicId) {
      try {
        await deleteImageFromCloudinary(
          publicId
        );

      } catch (error) {
        cleanupPending = true;

        console.error(
          "Cloudinary deletion requires retry:",
          publicId,
          error.message
        );
      }
    }

    return sendGallery(
      res,

      product,

      cleanupPending
        ? "Image removed from the gallery. Cloud storage cleanup requires a retry."
        : "Image deleted successfully.",

      200,

      {
        cleanupPending,
      }
    );

  } catch (error) {
    return handleControllerError(
      error,
      res,
      next
    );
  }
}
