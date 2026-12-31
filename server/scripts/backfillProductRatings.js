import "dotenv/config";

import mongoose from "mongoose";

import Product from "../modules/catalog/models/Product.js";

import {
  lockProductRating,
  recalculateProductRating,
} from "../modules/reviews/services/reviewService.js";

const APPLY_CHANGES =
  process.argv.includes("--apply");

async function backfillProductRatings() {
  if (!process.env.MONGO_URI) {
    throw new Error(
      "MONGO_URI is not configured."
    );
  }

  await mongoose.connect(
    process.env.MONGO_URI
  );

  console.log("MongoDB connected.");

  console.log(
    `Database: ${mongoose.connection.name}`
  );

  console.log(
    APPLY_CHANGES
      ? "Mode: APPLY"
      : "Mode: DRY RUN"
  );

  let processed = 0;
  let updated = 0;
  let failed = 0;

  const cursor = Product.find({})
    .select("_id name")
    .lean()
    .cursor();

  try {
    for await (const product of cursor) {
      processed += 1;

      if (!APPLY_CHANGES) {
        console.log(
          `[DRY RUN] ${product.name}`
        );

        continue;
      }

      const session =
        await mongoose.startSession();

      try {
        const result =
          await session.withTransaction(
            async () => {
              await lockProductRating(
                product._id,
                session
              );

              return recalculateProductRating(
                product._id,
                session
              );
            },

            {
              readPreference: "primary",

              readConcern: {
                level: "snapshot",
              },

              writeConcern: {
                w: "majority",
              },
            }
          );

        updated += 1;

        console.log(
          `[UPDATED] ${product.name}: ` +
          `${result.averageRating}/5 ` +
          `(${result.reviewCount} reviews)`
        );
      } catch (error) {
        failed += 1;

        console.error(
          `[FAILED] ${product._id}:`,
          error.message
        );
      } finally {
        await session.endSession();
      }
    }
  } finally {
    await cursor.close();
  }

  console.log("\nBackfill summary");

  console.table({
    processed,
    updated,
    failed,
  });

  if (failed > 0) {
    process.exitCode = 1;
  }
}

try {
  await backfillProductRatings();
} catch (error) {
  console.error(
    "Rating backfill failed:",
    error.message
  );

  process.exitCode = 1;
} finally {
  await mongoose.disconnect();

  console.log("MongoDB disconnected.");
}