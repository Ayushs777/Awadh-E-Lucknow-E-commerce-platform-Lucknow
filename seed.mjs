import mongoose from "mongoose";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load connection string dynamically from environment or .env.local
let MONGODB_URI = process.env.MONGODB_URI;
try {
  const envPath = path.join(__dirname, ".env.local");
  const envContent = await fs.readFile(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const parts = line.split("=");
    if (parts[0]?.trim() === "MONGODB_URI") {
      MONGODB_URI = parts.slice(1).join("=").trim();
      break;
    }
  }
} catch (e) {
  // .env.local might not exist, fallback to environment variable
}

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI is missing. Please define it in your environment or .env.local.");
  process.exit(1);
}

// Define schema directly in script to keep it self-contained
const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  formattedPrice: { type: String, required: true },
  originalPrice: { type: String },
  image: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  stock: { type: Number, required: true, default: 10 },
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected successfully!");

    console.log("Reading products.json...");
    const dataPath = path.join(__dirname, "src", "data", "products.json");
    const rawData = await fs.readFile(dataPath, "utf-8");
    const products = JSON.parse(rawData);

    console.log(`Found ${products.length} products. Clearing existing products...`);
    await Product.deleteMany({});
    
    console.log("Inserting products...");
    // Clean up IDs and formatting to match Schema
    const formattedProducts = products.map((p) => {
      // Create slug if missing
      const slug = p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      return {
        name: p.name,
        slug: slug,
        price: p.price,
        formattedPrice: p.formattedPrice,
        originalPrice: p.originalPrice,
        image: p.image,
        category: p.category,
        description: p.description || "Premium product from Aura-e-Awadh.",
        stock: 10,
      };
    });

    await Product.insertMany(formattedProducts);
    console.log("✅ Successfully seeded all products to MongoDB Cloud!");
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

seed();
