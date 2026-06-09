import mongoose from "mongoose";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const WORKSPACE_DIR = ".";

async function main() {
  console.log("=== Aura-e-Awadh Enterprise Codebase Audit & Healing ===");

  // 1. Load Environment Variables from WORKSPACE_DIR/.env.local
  const envPath = path.join(WORKSPACE_DIR, ".env.local");
  let envContent = "";
  try {
    envContent = await fs.readFile(envPath, "utf-8");
  } catch (err) {
    console.error("❌ Failed to read .env.local in workspace directory.");
    process.exit(1);
  }

  const envVars = {};
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    envVars[key] = value;
  }

  // 2. Validate Environment Config Formats
  const requiredKeys = [
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    "CLERK_SECRET_KEY",
    "MONGODB_URI",
    "NEXT_PUBLIC_RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET"
  ];

  console.log("\n[1] Environment Configs Validation:");
  let configsValid = true;
  for (const key of requiredKeys) {
    const val = envVars[key];
    if (!val) {
      console.log(`  ❌ Missing config variable: ${key}`);
      configsValid = false;
    } else {
      let formatOk = true;
      if (key.includes("CLERK_PUBLISHABLE_KEY") && !val.startsWith("pk_")) formatOk = false;
      if (key.includes("CLERK_SECRET_KEY") && !val.startsWith("sk_")) formatOk = false;
      if (key.includes("RAZORPAY_KEY_ID") && !val.startsWith("rzp_")) formatOk = false;
      
      if (formatOk) {
        console.log(`  ✔ Valid Format: ${key}`);
      } else {
        console.log(`  ⚠ Format Mismatch (may be invalid or test placeholder): ${key} ("${val.slice(0, 8)}...")`);
      }
    }
  }

  if (!configsValid) {
    console.error("❌ Missing vital configurations. Exiting...");
    process.exit(1);
  }

  // 3. Connect to Database
  console.log("\n[2] Database Connection Verification:");
  const mongoUri = envVars["MONGODB_URI"];
  try {
    await mongoose.connect(mongoUri);
    console.log("  ✔ Connected to MongoDB successfully.");
  } catch (err) {
    console.error("  ❌ Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }

  // Mongoose models registration
  const VariantSchema = new mongoose.Schema({
    size: String,
    color: String,
    price: Number,
    stock: Number,
    sku: String,
    image: String
  });

  const ProductSchema = new mongoose.Schema({
    name: String,
    slug: String,
    brand: String,
    gender: String,
    category: String,
    subcategory: String,
    productType: String,
    price: Number,
    comparePrice: Number,
    discount: Number,
    image: String,
    images: [String],
    description: String,
    variants: [VariantSchema],
    attributes: Map,
    stock: Number,
    status: String,
    gstRate: Number,
    tags: [String]
  }, { timestamps: true });

  const OrderSchema = new mongoose.Schema({
    customerName: String,
    customerEmail: String,
    customerPhone: String,
    shippingAddress: String,
    city: String,
    pinCode: String,
    items: Array,
    total: Number,
    status: String,
    paymentId: String,
    paymentMethod: String,
    couponCode: String,
    discountAmount: Number,
    trackingId: String,
    cancelReason: String,
    returnReason: String,
    invoiceNumber: String,
    date: Date
  }, { timestamps: true });

  const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
  const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);

  // 4. Data Integrity Check & Auto-Healing
  console.log("\n[3] Scanning Products Data Inconsistencies:");
  const products = await Product.find({});
  let healedCount = 0;
  let negativeStockCount = 0;
  let parentMismatchCount = 0;

  for (const prod of products) {
    let modified = false;

    // Check negative parent stock
    if (prod.stock < 0) {
      console.log(`  ⚠ Product "${prod.name}" has negative stock (${prod.stock}). Correcting to 0.`);
      prod.stock = 0;
      modified = true;
      negativeStockCount++;
    }

    // Check negative variant stock & variants sum mismatch
    if (prod.variants && prod.variants.length > 0) {
      let sumVariantStock = 0;
      for (const variant of prod.variants) {
        if (variant.stock < 0) {
          console.log(`  ⚠ Variant (Size: ${variant.size}, Color: ${variant.color}) of Product "${prod.name}" has negative stock (${variant.stock}). Correcting to 0.`);
          variant.stock = 0;
          modified = true;
          negativeStockCount++;
        }
        sumVariantStock += (variant.stock || 0);
      }

      if (prod.stock !== sumVariantStock) {
        console.log(`  ⚠ Product "${prod.name}" stock total (${prod.stock}) does not match sum of variants stock (${sumVariantStock}). Syncing.`);
        prod.stock = sumVariantStock;
        modified = true;
        parentMismatchCount++;
      }
    }

    if (modified) {
      await prod.save();
      healedCount++;
    }
  }

  console.log(`  ✔ Product Scan Finished. Healed ${healedCount} entries.`);
  console.log(`    - Negative stock corrections: ${negativeStockCount}`);
  console.log(`    - Parent stock sum mismatch corrections: ${parentMismatchCount}`);

  // 5. Check Duplicate Razorpay Payments
  console.log("\n[4] Scanning Orders for Duplicate Payments:");
  const orders = await Order.find({ paymentMethod: "Razorpay" });
  const paymentIds = {};
  const duplicatePaymentIds = new Set();

  for (const order of orders) {
    if (!order.paymentId) continue;
    if (paymentIds[order.paymentId]) {
      duplicatePaymentIds.add(order.paymentId);
    } else {
      paymentIds[order.paymentId] = order._id.toString();
    }
  }

  if (duplicatePaymentIds.size > 0) {
    console.log(`  ❌ Found ${duplicatePaymentIds.size} duplicate Razorpay payment IDs:`);
    for (const pid of duplicatePaymentIds) {
      console.log(`    - Duplicate Payment ID: ${pid}`);
    }
  } else {
    console.log("  ✔ Zero duplicate payment transactions detected in completed orders.");
  }

  // 6. Print Report Summary JSON
  console.log("\n[5] Diagnostics & Healing Results Summary:");
  const summaryReport = {
    configsValidatedCount: requiredKeys.length,
    databaseConnection: "SUCCESSFUL",
    productsScanned: products.length,
    negativeStockFixed: negativeStockCount,
    variantStockMismatchesFixed: parentMismatchCount,
    duplicatePaymentsCount: duplicatePaymentIds.size,
    status: healedCount > 0 ? "HEALED_DATA_SUCCESS" : "DATA_HEALTHY"
  };
  console.log(JSON.stringify(summaryReport, null, 2));

  await mongoose.disconnect();
  console.log("\nDisconnected from MongoDB.");
}

main().catch((err) => {
  console.error("Critical error in audit run:", err);
  process.exit(1);
});
