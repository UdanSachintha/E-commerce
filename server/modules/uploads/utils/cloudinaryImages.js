
import { randomUUID } from "node:crypto";

import cloudinary, {
  cloudinaryConfig,
} from "../../../config/cloudinary.js";


// Generate a unique Cloudinary public ID
export function createImagePublicId(productId) {
  return (
    `${cloudinaryConfig.folder}/` +
    `${productId}/${randomUUID()}`
  );
}


// Upload an optimized image buffer
export function uploadImageToCloudinary(
  buffer,
  publicId
) {
  return new Promise((resolve, reject) => {
    const uploadStream =
      cloudinary.uploader.upload_stream(
        {
          public_id: publicId,

          resource_type: "image",

          format: "webp",

          overwrite: false,

          unique_filename: false,
        },

        (error, result) => {
          if (error) {
            return reject(error);
          }

          if (!result?.secure_url || !result?.public_id) {
            return reject(
              new Error(
                "Invalid Cloudinary upload response."
              )
            );
          }

          resolve(result);
        }
      );

    uploadStream.on("error", reject);

    uploadStream.end(buffer);
  });
}


// Delete an image from Cloudinary
export async function deleteImageFromCloudinary(
  publicId
) {
  if (!publicId) {
    return {
      result: "not found",
    };
  }

  const result =
    await cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: "image",

        invalidate: true,
      }
    );

  if (
    result.result !== "ok" &&
    result.result !== "not found"
  ) {
    throw new Error(
      "Cloudinary image deletion failed."
    );
  }

  return result;
}


// Clean up multiple uploaded images
export async function cleanupUploadedImages(
  publicIds
) {
  const failedPublicIds = [];

  for (const publicId of publicIds) {
    try {
      await deleteImageFromCloudinary(
        publicId
      );
    } catch (error) {
      failedPublicIds.push(publicId);

      console.error(
        "Cloudinary cleanup failed:",
        publicId,
        error.message
      );
    }
  }

  return failedPublicIds;
}
