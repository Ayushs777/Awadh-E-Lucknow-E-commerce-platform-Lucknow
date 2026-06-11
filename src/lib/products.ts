import connectToDatabase from "@/lib/mongodb";
import { Product as ProductModel } from "@/models/Product";

export type ProductCategory = "Shirts" | "T-Shirts" | "Kurtas" | "Trousers" | "Sherwanis";

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  formattedPrice: string;
  originalPrice?: string;
  image: string;
  category: ProductCategory;
  description: string;
  stock: number;
  brand?: string;
  gender?: string;
  subcategory?: string;
  productType?: string;
  comparePrice?: number;
  discount?: number;
  images?: string[];
  variants?: Record<string, unknown>[];
  attributes?: Record<string, string>;
}

function mapProduct(p: Record<string, unknown> | import("mongoose").LeanDocument<import("@/models/Product").IProduct> | any): Product {
  return {
    id: p._id.toString(),
    slug: p.slug,
    name: p.name,
    price: p.price,
    formattedPrice: p.formattedPrice,
    originalPrice: p.originalPrice,
    image: p.image,
    category: p.category as ProductCategory,
    description: p.description,
    stock: p.stock ?? 0,
    brand: p.brand || "Aura-e-Awadh",
    gender: p.gender || "Men",
    subcategory: p.subcategory || "",
    productType: p.productType || "",
    comparePrice: p.comparePrice,
    discount: p.discount || 0,
    images: p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : []),
    variants: p.variants ? JSON.parse(JSON.stringify(p.variants)) : [],
    attributes: p.attributes ? (p.attributes instanceof Map ? Object.fromEntries(p.attributes) : JSON.parse(JSON.stringify(p.attributes))) : {},
  };
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    await connectToDatabase();
    const rawProducts = await ProductModel.find({}).sort({ createdAt: -1 }).lean();
    return rawProducts.map(mapProduct);
  } catch (error) {
    console.error("Failed to load products:", error);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  try {
    await connectToDatabase();
    const p = await ProductModel.findOne({ slug }).lean();
    if (!p) return undefined;
    return mapProduct(p);
  } catch (error) {
    console.error("Failed to load product:", error);
    return undefined;
  }
}
