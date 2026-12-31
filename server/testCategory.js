import dotenv from "dotenv";
import mongoose from "mongoose";

import Category from "./modules/catalog/models/Category.js";

dotenv.config();

const testIds = [];

const testCategoryModel = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully.");

    // Ensure indexes are initialized

    await Category.init();

    const suffix = Date.now();

    // ======================================
    // TEST 1: CREATE MAIN CATEGORY
    // ======================================

    const parent = await Category.create({
      name: `Test Sofas ${suffix}`,
      description: "Temporary test category",
      displayOrder: 1,
    });

    testIds.push(parent._id);

    console.log("\nMain category created:");

    console.log(parent.toObject());

    // ======================================
    // TEST 2: CREATE SUBCATEGORY
    // ======================================

    const child = await Category.create({
      name: `Test Fabric Sofas ${suffix}`,
      description: "Temporary test subcategory",
      parentCategory: parent._id,
      displayOrder: 2,
    });

    testIds.push(child._id);

    console.log("\nSubcategory created:");

    console.log(child.toObject());

    // ======================================
    // TEST 3: POPULATE PARENT CATEGORY
    // ======================================

    const populatedCategory =
      await Category.findById(child._id)
        .populate("parentCategory", "name slug");

    console.log("\nPopulated subcategory:");

    console.log(populatedCategory.toObject());

    // ======================================
    // TEST 4: VALIDATION
    // ======================================

    const invalidCategory = new Category({
      name: "A",
      displayOrder: -1,
    });

    try {
      await invalidCategory.validate();

      console.error("Validation test failed.");
    } catch (error) {
      if (error.name !== "ValidationError") {
        throw error;
      }

      console.log("\nValidation test passed:");

      console.log(error.message);
    }

    // ======================================
    // TEST 5: DUPLICATE SLUG
    // ======================================

    try {
      const duplicate = await Category.create({
        name: parent.name,
      });

      testIds.push(duplicate._id);

      console.error("Duplicate slug test failed.");
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }

      console.log("\nDuplicate slug test passed.");
    }

    // ======================================
    // TEST 6: SELF-REFERENCE VALIDATION
    // ======================================

    const selfReference = new Category({
      name: `Test Self Reference ${suffix}`,
    });

    selfReference.parentCategory =
      selfReference._id;

    try {
      await selfReference.validate();

      console.error("Self-reference test failed.");
    } catch (error) {
      if (error.name !== "ValidationError") {
        throw error;
      }

      console.log(
        "\nSelf-reference validation passed."
      );
    }
  } catch (error) {
    console.error("\nTest error:", error.message);

    process.exitCode = 1;
  } finally {
    try {
      if (
        mongoose.connection.readyState === 1 &&
        testIds.length > 0
      ) {
        await Category.deleteMany({
          _id: { $in: testIds },
        });

        console.log("\nTemporary test data removed.");
      }
    } catch (error) {
      console.error("Cleanup failed:", error.message);

      process.exitCode = 1;
    } finally {
      await mongoose.disconnect();

      console.log("MongoDB disconnected.");
    }
  }
};

testCategoryModel();