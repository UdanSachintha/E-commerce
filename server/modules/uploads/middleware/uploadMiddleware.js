
import multer from "multer";
import sharp from "sharp";

import {
  cloudinaryConfig,
} from "../../../config/cloudinary.js";


// ==========================================
// IMAGE PROCESSING CONFIGURATION
// ==========================================

const MAX_INPUT_PIXELS = 40_000_000;

const allowedImageFormats = new Set([
  "jpeg",
  "png",
  "webp",
]);

const formatMimeTypes = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};


// ==========================================
// CUSTOM UPLOAD ERROR
// ==========================================

export class ImageUploadError extends Error {
  constructor(message, statusCode = 400) {
    super(message);

    this.name = "ImageUploadError";
    this.statusCode = statusCode;
  }
}


// ==========================================
// MULTER STORAGE
// ==========================================

const storage = multer.memoryStorage();


// ==========================================
// FILE TYPE VALIDATION
// ==========================================

const fileFilter = (req, file, callback) => {
  const isAllowed =
    cloudinaryConfig.allowedMimeTypes.includes(
      file.mimetype
    );

  if (!isAllowed) {
    return callback(
      new ImageUploadError(
        "Only JPG, JPEG, PNG and WebP images are allowed.",
        415
      )
    );
  }

  callback(null, true);
};


// ==========================================
// MULTER CONFIGURATION
// ==========================================

const upload = multer({
  storage,

  fileFilter,

  limits: {
    fileSize: cloudinaryConfig.maxFileSize,

    files: cloudinaryConfig.maxImages,

    fields: 0,

    parts: cloudinaryConfig.maxImages + 1,
  },
});


// ==========================================
// UPLOAD MULTIPLE PRODUCT IMAGES
// ==========================================

export function uploadProductImages(
  req,
  res,
  next
) {
  if (!req.is("multipart/form-data")) {
    return next(
      new ImageUploadError(
        "Content-Type must be multipart/form-data.",
        415
      )
    );
  }

  upload.array(
    "images",
    cloudinaryConfig.maxImages
  )(req, res, next);
}


// ==========================================
// PROCESS AN INDIVIDUAL IMAGE
// ==========================================

export async function processSingleImage(file) {
  if (
    !file ||
    !Buffer.isBuffer(file.buffer) ||
    file.buffer.length === 0
  ) {
    throw new ImageUploadError(
      "An empty or invalid image was provided."
    );
  }

  if (
    file.buffer.length >
    cloudinaryConfig.maxFileSize
  ) {
    throw new ImageUploadError(
      "Each image must not exceed 5 MB.",
      413
    );
  }

  if (
    !cloudinaryConfig.allowedMimeTypes.includes(
      file.mimetype
    )
  ) {
    throw new ImageUploadError(
      "Unsupported image type.",
      415
    );
  }

  try {
    // Read actual image metadata.
    const image = sharp(file.buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "warning",
    });

    const metadata = await image.metadata();

    // Validate the actual image format.
    if (
      !allowedImageFormats.has(metadata.format)
    ) {
      throw new ImageUploadError(
        "The uploaded file is not a supported image.",
        415
      );
    }

    // Prevent MIME type spoofing.
    if (
      formatMimeTypes[metadata.format] !==
      file.mimetype
    ) {
      throw new ImageUploadError(
        "The file content does not match its declared image type.",
        415
      );
    }

    // Validate image dimensions.
    if (!metadata.width || !metadata.height) {
      throw new ImageUploadError(
        "Invalid image dimensions."
      );
    }

    if (
      metadata.width * metadata.height >
      MAX_INPUT_PIXELS
    ) {
      throw new ImageUploadError(
        "Image dimensions are too large.",
        413
      );
    }

    // Reject animated or multi-page images.
    if ((metadata.pages ?? 1) > 1) {
      throw new ImageUploadError(
        "Animated and multi-page images are not supported.",
        415
      );
    }

    // Resize and optimize the image.
    const { data, info } = await image

      // Correct EXIF orientation.
      .rotate()

      // Maintain the original aspect ratio.
      .resize({
        width: cloudinaryConfig.maxWidth,

        height: cloudinaryConfig.maxHeight,

        fit: "inside",

        withoutEnlargement: true,
      })

      // Convert to WebP.
      .webp({
        quality: cloudinaryConfig.imageQuality,
        effort: 4,
      })

      // Return the buffer and output metadata.
      .toBuffer({
        resolveWithObject: true,
      });

    return {
      originalName: file.originalname,

      buffer: data,

      mimetype: "image/webp",

      format: info.format,

      width: info.width,

      height: info.height,

      size: info.size,

      originalSize: file.buffer.length,
    };

  } catch (error) {
    if (error instanceof ImageUploadError) {
      throw error;
    }

    if (
      /pixel limit/i.test(error.message)
    ) {
      throw new ImageUploadError(
        "Image dimensions exceed the allowed pixel limit.",
        413
      );
    }

    throw new ImageUploadError(
      "Unable to process the image. The file may be corrupted or invalid.",
      400
    );
  }
}


// ==========================================
// PROCESS MULTIPLE PRODUCT IMAGES
// ==========================================

export async function processProductImages(
  req,
  res,
  next
) {
  try {
    const files = req.files;

    if (
      !Array.isArray(files) ||
      files.length === 0
    ) {
      throw new ImageUploadError(
        "Please select at least one image."
      );
    }

    if (
      files.length >
      cloudinaryConfig.maxImages
    ) {
      throw new ImageUploadError(
        `A maximum of ${cloudinaryConfig.maxImages} images is allowed.`
      );
    }

    const processedImages = [];

    // Process sequentially to reduce
    // peak memory and CPU usage.
    for (const file of files) {
      const processedImage =
        await processSingleImage(file);

      processedImages.push(processedImage);

      // Release the original buffer reference.
      delete file.buffer;
    }

    req.processedImages = processedImages;

    delete req.files;

    next();

  } catch (error) {
    delete req.files;
    delete req.processedImages;

    next(error);
  }
}


// ==========================================
// UPLOAD ERROR HANDLER
// ==========================================

export function handleUploadError(
  error,
  req,
  res,
  next
) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof multer.MulterError) {
    delete req.files;
    delete req.processedImages;

    switch (error.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(413).json({
          success: false,
          message:
            "Each image must not exceed 5 MB.",
        });

      case "LIMIT_FILE_COUNT":
        return res.status(400).json({
          success: false,
          message:
            `A maximum of ${cloudinaryConfig.maxImages} images is allowed.`,
        });

      case "LIMIT_UNEXPECTED_FILE":
        return res.status(400).json({
          success: false,
          message:
            "Unexpected file field or too many images. Use the 'images' field.",
        });

      case "LIMIT_FIELD_COUNT":
        return res.status(400).json({
          success: false,
          message:
            "Only image files are allowed in this request.",
        });

      case "LIMIT_PART_COUNT":
        return res.status(400).json({
          success: false,
          message:
            "Too many multipart form entries.",
        });

      default:
        return res.status(400).json({
          success: false,
          message:
            "Image upload validation failed.",
        });
    }
  }

  if (error instanceof ImageUploadError) {
    delete req.files;
    delete req.processedImages;

    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  // Pass unrelated errors to the
  // application's global error handler.
  next(error);
}
