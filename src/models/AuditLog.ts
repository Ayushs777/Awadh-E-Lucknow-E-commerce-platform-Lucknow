import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAuditLog extends Document {
  adminEmail: string;
  action: string;
  resourceType: "product" | "order" | "user" | "coupon" | "category" | "settings" | "inventory";
  resourceId?: string;
  resourceName?: string;
  details?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    adminEmail: { type: String, required: true },
    action: { type: String, required: true },
    resourceType: {
      type: String,
      enum: ["product", "order", "user", "coupon", "category", "settings", "inventory"],
      required: true,
    },
    resourceId: { type: String },
    resourceName: { type: String },
    details: { type: String },
  },
  { timestamps: true }
);

export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
