
import sharp from "sharp";
import { randomUUID } from "node:crypto";

import cloudinary, {
  cloudinaryConfig,
} from "../config/cloudinary.js";

async function runUploadTest() {
  const publicId =
    `${cloudinaryConfig.folder}/tests/${randomUUID()}`;

  try {
    console.log("Creating test image...");

    const imageBuffer = await sharp({
      create: {
        width: 400,
        height: 300,
        channels: 3,
        background: "#1F483A",
      },
    })
      .webp({ quality: 85 })
      .toBuffer();

    console.log("Uploading test image...");

    const result = await new Promise(
      (resolve, reject) => {
        const uploadStream =
          cloudinary.uploader.upload_stream(
            {
              public_id: publicId,
              resource_type: "image",
              format: "webp",
              overwrite: false,
            },
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve(result);
              }
            }
          );

        uploadStream.end(imageBuffer);
      }
    );

    console.log("Image uploaded successfully!");

    console.log("Public ID:", result.public_id);

    console.log("Image URL:", result.secure_url);

    console.log("Format:", result.format);

    console.log("Width:", result.width);

    console.log("Height:", result.height);

  } catch (error) {
    console.error(
      "Upload test failed:",
      error.message
    );

    process.exitCode = 1;

  } finally {
    try {
      console.log("Cleaning up test image...");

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
          `Unexpected deletion result: ${result.result}`
        );
      }

      console.log(
        "Cleanup result:",
        result.result
      );
    } catch (error) {
      console.error(
        "Cleanup failed:",
        error.message
      );

      console.error(
        "Check this asset manually:",
        publicId
      );

      process.exitCode = 1;
    }
  }
}

runUploadTest();
