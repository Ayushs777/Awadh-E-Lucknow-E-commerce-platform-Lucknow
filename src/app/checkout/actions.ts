"use server";

import connectToDatabase from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Coupon } from "@/models/Coupon";
import { revalidatePath } from "next/cache";
import { currentUser } from "@clerk/nextjs/server";
import { validateCouponForSubtotal } from "@/lib/coupon";
import {
  validateAndBuildOrderItems,
  decrementStockItems,
  restoreStockItems,
} from "@/lib/inventory";

export async function validateCouponAction(code: string, subtotal: number) {
  try {
    await connectToDatabase();
    const result = await validateCouponForSubtotal(code, subtotal);
    if (!result.ok) {
      return { success: false, error: result.error };
    }
    return {
      success: true,
      code: result.coupon.code,
      discountType: result.discount.discountType,
      discountPercentage: result.discount.discountPercentage,
      discountFlat: result.discount.discountFlat,
      discountAmount: result.discount.discountAmount,
    };
  } catch (error) {
    console.error("Error validating coupon:", error);
    return { success: false, error: "Failed to validate coupon." };
  }
}

export async function createOrderRecord(orderData: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  pinCode: string;
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    selectedSize?: string;
    selectedColor?: string;
    variantSku?: string;
  }>;
  total: number;
  paymentMethod: "COD" | "Razorpay";
  status: "Pending" | "Paid";
  couponCode?: string;
  idempotencyKey?: string;
}) {
  try {
    const user = await currentUser();
    if (!user) {
      return { success: false, error: "You must be logged in to place an order." };
    }

    const email = user.primaryEmailAddress?.emailAddress;
    if (!email || email.toLowerCase() !== orderData.customerEmail.toLowerCase()) {
      return { success: false, error: "Unauthorized email address." };
    }

    await connectToDatabase();

    if (orderData.idempotencyKey) {
      const existing = await Order.findOne({ idempotencyKey: orderData.idempotencyKey });
      if (existing) {
        return {
          success: true,
          orderId: existing._id.toString(),
          alreadyProcessed: true,
        };
      }
    }

    const itemResult = await validateAndBuildOrderItems(orderData.items);
    if (!itemResult.ok) {
      return { success: false, error: itemResult.error };
    }

    let discountAmount = 0;
    let finalTotal = itemResult.subtotal;

    if (orderData.couponCode) {
      const couponResult = await validateCouponForSubtotal(
        orderData.couponCode,
        itemResult.subtotal
      );
      if (!couponResult.ok) {
        return { success: false, error: couponResult.error };
      }
      discountAmount = couponResult.discount.discountAmount;
      finalTotal = couponResult.discount.finalTotal;
    }

    const verifiedOrderData = {
      ...orderData,
      customerEmail: email,
      items: itemResult.items,
      total: finalTotal,
      discountAmount,
      couponCode: orderData.couponCode ? orderData.couponCode.toUpperCase() : undefined,
      idempotencyKey: orderData.idempotencyKey,
    };

    const stockResult = await decrementStockItems(itemResult.items);
    if (!stockResult.ok) {
      if (stockResult.decremented.length > 0) {
        await restoreStockItems(stockResult.decremented);
      }
      return { success: false, error: stockResult.error };
    }

    let newOrder;
    try {
      newOrder = await Order.create(verifiedOrderData);
    } catch (createError) {
      await restoreStockItems(itemResult.items);
      throw createError;
    }

    if (orderData.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: orderData.couponCode.toUpperCase() },
        { $inc: { usageCount: 1 } }
      );
    }

    revalidatePath("/profile/orders");

    return { success: true, orderId: newOrder._id.toString() };
  } catch (error) {
    console.error("Failed to save order to database:", error);
    return { success: false, error: "Database error" };
  }
}
