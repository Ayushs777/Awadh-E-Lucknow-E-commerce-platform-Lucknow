import mongoose, { Schema, Document, Model } from "mongoose";

export interface IStoreSettings extends Document {
  storeName: string;
  supportEmail: string;
  currency: string;
  phone: string;
  address: string;
  logoUrl: string;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  gstNumber: string;
  freeShippingThreshold: number;
  shippingCharge: number;
  defaultGstRate: 0 | 5 | 12 | 18;
  createdAt: Date;
  updatedAt: Date;
}

const StoreSettingsSchema = new Schema<IStoreSettings>(
  {
    storeName: { type: String, default: "Aura-e-Awadh" },
    supportEmail: { type: String, default: "support@auraeawadh.in" },
    currency: { type: String, default: "INR (₹)" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    logoUrl: { type: String, default: "" },
    razorpayKeyId: { type: String, default: "" },
    razorpayKeySecret: { type: String, default: "" },
    gstNumber: { type: String, default: "" },
    freeShippingThreshold: { type: Number, default: 999 },
    shippingCharge: { type: Number, default: 99 },
    defaultGstRate: { type: Number, enum: [0, 5, 12, 18], default: 12 },
  },
  { timestamps: true }
);

export const StoreSettings: Model<IStoreSettings> =
  mongoose.models.StoreSettings || mongoose.model<IStoreSettings>("StoreSettings", StoreSettingsSchema);
