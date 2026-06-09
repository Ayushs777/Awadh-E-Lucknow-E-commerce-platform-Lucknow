import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICoupon extends Document {
  code: string;
  discountType: 'percentage' | 'flat';
  discountPercentage?: number;
  discountFlat?: number;
  isActive: boolean;
  expiryDate: Date;
  minPurchaseAmount?: number;
  usageLimit?: number;
  usageCount: number;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    discountType: { type: String, enum: ['percentage', 'flat'], default: 'percentage' },
    discountPercentage: { type: Number, min: 1, max: 100 },
    discountFlat: { type: Number, min: 1 },
    isActive: { type: Boolean, default: true },
    expiryDate: { type: Date, required: true },
    minPurchaseAmount: { type: Number, default: 0 },
    usageLimit: { type: Number, default: null },
    usageCount: { type: Number, default: 0 },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

export const Coupon: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);
