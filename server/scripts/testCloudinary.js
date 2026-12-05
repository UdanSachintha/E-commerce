
import {
  testCloudinaryConnection,
  cloudinaryConfig,
} from "../config/cloudinary.js";

async function runTest() {
  try {
    console.log(
      "Testing Cloudinary connection..."
    );

    const result =
      await testCloudinaryConnection();

    console.log(
      "Cloudinary connected successfully!"
    );

    console.log(
      "Connection status:",
      result.status
    );

    console.log(
      "Cloud name:",
      process.env.CLOUDINARY_CLOUD_NAME
    );

    console.log(
      "Product folder:",
      cloudinaryConfig.folder
    );

    console.log(
      "Maximum images:",
      cloudinaryConfig.maxImages
    );

    console.log(
      "Maximum file size:",
      cloudinaryConfig.maxFileSize /
        (1024 * 1024),
      "MB"
    );
  } catch (error) {
    console.error(
      "Cloudinary connection failed."
    );

    console.error(
      "Error:",
      error.message
    );

    process.exitCode = 1;
  }
}

runTest();
