
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

const requiredVariables = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const missingVariables = requiredVariables.filter(
  (variable) => !process.env[variable]?.trim()
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing Cloudinary environment variables: ${missingVariables.join(", ")}`
  );
}

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// Product image configuration
export const cloudinaryConfig = Object.freeze({
  folder:
    process.env.CLOUDINARY_FOLDER ||
    "velora/products",

  maxFileSize: 5 * 1024 * 1024,

  maxImages: 8,

  allowedFormats: [
    "jpg",
    "jpeg",
    "png",
    "webp",
  ],

  allowedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
  ],

  maxWidth: 1600,

  maxHeight: 1600,

  imageQuality: 85,
});

// Test Cloudinary connection
export async function testCloudinaryConnection() {
  const result = await cloudinary.api.ping();

  if (result.status !== "ok") {
    throw new Error(
      "Cloudinary connection verification failed."
    );
  }

  return result;
}

export default cloudinary;
