import mongoose, { Schema, Document, Model } from "mongoose";

export interface IVariant {
  size: string;
  color: string;
  price?: number;
  stock: number;
  sku: string;
  image?: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  brand: string;
  gender: 'Men' | 'Women' | 'Kids' | 'Unisex';
  category: string;
  subcategory?: string;
  productType?: string;
  price: number;
  comparePrice?: number;
  discount?: number;
  formattedPrice: string;
  originalPrice?: string;
  image: string; // Keeps backwards compatibility
  images: string[];
  description: string;
  variants: IVariant[];
  attributes: Record<string, string>;
  stock: number;
  status: 'Active' | 'Draft';
  gstRate: 0 | 5 | 12 | 18;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    brand: { type: String, required: true, default: "Aura-e-Awadh" },
    gender: { 
      type: String, 
      enum: ['Men', 'Women', 'Kids', 'Unisex'], 
      default: 'Women',
      required: true 
    },
    category: { type: String, required: true },
    subcategory: { type: String },
    productType: { type: String },
    price: { type: Number, required: true },
    comparePrice: { type: Number },
    discount: { type: Number, default: 0 },
    formattedPrice: { type: String, required: true },
    originalPrice: { type: String },
    image: { type: String, required: true }, // Backwards compatibility thumbnail
    images: { type: [String], default: [] },
    description: { type: String, required: true },
    variants: [
      {
        size: { type: String, required: true },
        color: { type: String, required: true },
        price: { type: Number },
        stock: { type: Number, required: true, default: 0 },
        sku: { type: String, required: true },
        image: { type: String }
      }
    ],
    attributes: { 
      type: Map, 
      of: String,
      default: {}
    },
    stock: { type: Number, required: true, default: 10 },
    status: { type: String, enum: ['Active', 'Draft'], default: 'Active', required: true },
    gstRate: { type: Number, enum: [0, 5, 12, 18], default: 12 },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
