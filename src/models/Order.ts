import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOrder extends Document {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  pinCode: string;
  items: Record<string, unknown>[];
  total: number;
  status: 'Pending' | 'Paid' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Return Requested' | 'Returned';
  paymentId?: string;
  paymentMethod: 'COD' | 'Razorpay';
  couponCode?: string;
  discountAmount?: number;
  trackingId?: string;
  cancelReason?: string;
  returnReason?: string;
  invoiceNumber?: string;
  idempotencyKey?: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema: Schema = new Schema(
  {
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    shippingAddress: { type: String, required: true },
    city: { type: String, required: true },
    pinCode: { type: String, required: true },
    items: { type: Array, required: true },
    total: { type: Number, required: true },
    status: { 
      type: String, 
      enum: ['Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled', 'Return Requested', 'Returned'], 
      default: 'Pending' 
    },
    paymentId: { type: String },
    paymentMethod: { type: String, enum: ['COD', 'Razorpay'], required: true },
    couponCode: { type: String },
    discountAmount: { type: Number },
    trackingId: { type: String },
    cancelReason: { type: String },
    returnReason: { type: String },
    invoiceNumber: { type: String },
    idempotencyKey: { type: String, unique: true, sparse: true },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);
