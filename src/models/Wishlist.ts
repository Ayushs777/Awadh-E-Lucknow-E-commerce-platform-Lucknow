import mongoose, { Schema, Document, Model } from "mongoose";

export interface IWishlist extends Document {
  userEmail: string;
  items: string[];
  createdAt: Date;
  updatedAt: Date;
}

const WishlistSchema = new Schema<IWishlist>(
  {
    userEmail: { type: String, required: true, index: true },
    items: [{ type: String }],
  },
  { timestamps: true }
);

export const Wishlist: Model<IWishlist> =
  mongoose.models.Wishlist || mongoose.model<IWishlist>("Wishlist", WishlistSchema);
