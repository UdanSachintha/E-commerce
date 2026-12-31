
import express from "express";
import sharp from "sharp";

import assert from "node:assert/strict";
import { once } from "node:events";

import {
  uploadProductImages,
  processProductImages,
  handleUploadError,
} from "../modules/uploads/middleware/uploadMiddleware.js";


// ==========================================
// TEMPORARY TEST APPLICATION
// ==========================================

const app = express();

app.post(
  "/test/images",

  uploadProductImages,

  processProductImages,

  (req, res) => {
    const images = req.processedImages.map(
      (image) => ({
        originalName: image.originalName,

        mimetype: image.mimetype,

        format: image.format,

        width: image.width,

        height: image.height,

        size: image.size,

        originalSize: image.originalSize,
      })
    );

    res.status(200).json({
      success: true,
      count: images.length,
      images,
    });
  },

  handleUploadError
);


// ==========================================
// TEST ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    success: false,
    message: "Unexpected test server error.",
  });
});


// ==========================================
// CREATE TEST IMAGES
// ==========================================

async function createTestImage(
  width = 2000,
  height = 1500,
  format = "jpeg"
) {
  return sharp({
    create: {
      width,
      height,
      channels: 3,
      background: "#1F483A",
    },
  })
    .toFormat(format)
    .toBuffer();
}


// ==========================================
// SEND MULTIPART REQUEST
// ==========================================

async function sendImages(
  baseUrl,
  files,
  fieldName = "images"
) {
  const formData = new FormData();

  for (const file of files) {
    const blob = new Blob(
      [file.buffer],
      { type: file.mimetype }
    );

    formData.append(
      fieldName,
      blob,
      file.name
    );
  }

  const response = await fetch(
    `${baseUrl}/test/images`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  return {
    status: response.status,
    data,
  };
}


// ==========================================
// RUN TESTS
// ==========================================

async function runTests() {
  const server = app.listen(
    0,
    "127.0.0.1"
  );

  try {
    await once(server, "listening");

    const { port } = server.address();

    const baseUrl =
      `http://127.0.0.1:${port}`;

    console.log(
      "\nStarting image middleware tests...\n"
    );

    const jpegBuffer =
      await createTestImage();

    const pngBuffer =
      await createTestImage(
        800,
        600,
        "png"
      );

    const webpBuffer =
      await createTestImage(
        800,
        600,
        "webp"
      );

    const validImage = {
      buffer: jpegBuffer,
      mimetype: "image/jpeg",
      name: "sofa.jpg",
    };

    let result;


    // TEST 1: Valid JPEG image

    result = await sendImages(
      baseUrl,
      [validImage]
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.count, 1);

    assert.equal(
      result.data.images[0].format,
      "webp"
    );

    assert.equal(
      result.data.images[0].width,
      1600
    );

    assert.equal(
      result.data.images[0].height,
      1200
    );

    console.log(
      "PASS 1: JPEG validation and resizing"
    );


    // TEST 2: Multiple valid images

    result = await sendImages(
      baseUrl,
      [
        validImage,
        {
          buffer: pngBuffer,
          mimetype: "image/png",
          name: "chair.png",
        },
        {
          buffer: webpBuffer,
          mimetype: "image/webp",
          name: "table.webp",
        },
      ]
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.count, 3);

    assert.ok(
      result.data.images.every(
        (image) => image.format === "webp"
      )
    );

    console.log(
      "PASS 2: Multiple image processing"
    );


    // TEST 3: Small images not enlarged

    assert.equal(
      result.data.images[1].width,
      800
    );

    assert.equal(
      result.data.images[1].height,
      600
    );

    console.log(
      "PASS 3: Small image dimensions preserved"
    );


    // TEST 4: Unsupported file type

    result = await sendImages(
      baseUrl,
      [
        {
          buffer: Buffer.from("Test document"),
          mimetype: "text/plain",
          name: "document.txt",
        },
      ]
    );

    assert.equal(result.status, 415);

    console.log(
      "PASS 4: Unsupported file rejected"
    );


    // TEST 5: Corrupted image

    result = await sendImages(
      baseUrl,
      [
        {
          buffer: Buffer.from(
            "This is not an actual image"
          ),
          mimetype: "image/jpeg",
          name: "fake.jpg",
        },
      ]
    );

    assert.equal(result.status, 400);

    console.log(
      "PASS 5: Corrupted image rejected"
    );


    // TEST 6: Incorrect MIME type

    result = await sendImages(
      baseUrl,
      [
        {
          buffer: pngBuffer,
          mimetype: "image/jpeg",
          name: "fake.jpg",
        },
      ]
    );

    assert.equal(result.status, 415);

    console.log(
      "PASS 6: MIME type spoofing rejected"
    );


    // TEST 7: File exceeds 5 MB

    result = await sendImages(
      baseUrl,
      [
        {
          buffer: Buffer.alloc(
            5 * 1024 * 1024 + 1
          ),
          mimetype: "image/jpeg",
          name: "large.jpg",
        },
      ]
    );

    assert.equal(result.status, 413);

    console.log(
      "PASS 7: Oversized file rejected"
    );


    // TEST 8: More than eight images

    result = await sendImages(
      baseUrl,
      Array.from(
        { length: 9 },
        (_, index) => ({
          ...validImage,
          name: `image-${index}.jpg`,
        })
      )
    );

    assert.equal(result.status, 400);

    console.log(
      "PASS 8: Maximum image count enforced"
    );


    // TEST 9: Empty image request

    result = await sendImages(
      baseUrl,
      []
    );

    assert.equal(result.status, 400);

    console.log(
      "PASS 9: Empty upload rejected"
    );


    // TEST 10: Incorrect field name

    result = await sendImages(
      baseUrl,
      [validImage],
      "files"
    );

    assert.equal(result.status, 400);

    console.log(
      "PASS 10: Incorrect field name rejected"
    );


    // TEST 11: Excessive image dimensions

    const largePixelImage =
      await createTestImage(
        7000,
        6000,
        "png"
      );

    assert.ok(
      largePixelImage.length <=
        5 * 1024 * 1024
    );

    result = await sendImages(
      baseUrl,
      [
        {
          buffer: largePixelImage,
          mimetype: "image/png",
          name: "large-dimensions.png",
        },
      ]
    );

    assert.equal(result.status, 413);

    console.log(
      "PASS 11: Excessive pixel count rejected"
    );


    // TEST 12: Incorrect Content-Type

    const response = await fetch(
      `${baseUrl}/test/images`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({}),
      }
    );

    assert.equal(response.status, 415);

    console.log(
      "PASS 12: Incorrect Content-Type rejected"
    );


    console.log(
      "\nAll 12 image middleware tests passed!"
    );

  } catch (error) {
    console.error(
      "\nImage middleware test failed:"
    );

    console.error(error);

    process.exitCode = 1;

  } finally {
    await new Promise((resolve) => {
      server.close(resolve);
    });
  }
}

runTests();
