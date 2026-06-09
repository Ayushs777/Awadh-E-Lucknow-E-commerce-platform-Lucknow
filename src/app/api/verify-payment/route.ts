import { NextResponse } from "next/server";
import crypto from "crypto";
import connectToDatabase from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Coupon } from "@/models/Coupon";
import { revalidatePath } from "next/cache";
import { auth, currentUser } from "@clerk/nextjs/server";
import { validateCouponForSubtotal } from "@/lib/coupon";
import {
  validateAndBuildOrderItems,
  decrementStockItems,
  restoreStockItems,
} from "@/lib/inventory";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized: Please sign in." }, { status: 401 });
    }

    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      orderData,
    } = await req.json();

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature || !orderData) {
      return NextResponse.json({ error: "Missing required verification fields." }, { status: 400 });
    }

    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if (!email || email.toLowerCase() !== orderData.customerEmail.toLowerCase()) {
      return NextResponse.json(
        { error: "Payment verification failed: Unauthorized email address." },
        { status: 403 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json({ error: "Razorpay secret key not configured on server." }, { status: 500 });
    }

    const hmac = crypto.createHmac("sha256", secret);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generatedSignature = hmac.digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: "Payment verification failed: Invalid transaction signature." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const existingOrder = await Order.findOne({ paymentId: razorpay_payment_id });
    if (existingOrder) {
      return NextResponse.json({
        success: true,
        orderId: existingOrder._id.toString(),
        alreadyProcessed: true,
      });
    }

    const itemResult = await validateAndBuildOrderItems(orderData.items);
    if (!itemResult.ok) {
      return NextResponse.json({ error: itemResult.error }, { status: 400 });
    }

    let discountAmount = 0;
    let finalTotal = itemResult.subtotal;

    if (orderData.couponCode) {
      const couponResult = await validateCouponForSubtotal(
        orderData.couponCode,
        itemResult.subtotal
      );
      if (!couponResult.ok) {
        return NextResponse.json({ error: couponResult.error }, { status: 400 });
      }
      discountAmount = couponResult.discount.discountAmount;
      finalTotal = couponResult.discount.finalTotal;
    }

    const verifiedOrderData = {
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone,
      shippingAddress: orderData.shippingAddress,
      city: orderData.city,
      pinCode: orderData.pinCode,
      items: itemResult.items,
      total: finalTotal,
      status: "Paid" as const,
      paymentId: razorpay_payment_id,
      paymentMethod: "Razorpay" as const,
      couponCode: orderData.couponCode ? orderData.couponCode.toUpperCase() : undefined,
      discountAmount,
    };

    const stockResult = await decrementStockItems(itemResult.items);
    if (!stockResult.ok) {
      if (stockResult.decremented.length > 0) {
        await restoreStockItems(stockResult.decremented);
      }
      return NextResponse.json({ error: stockResult.error }, { status: 400 });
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
    revalidatePath("/admin/orders");

    return NextResponse.json({ success: true, orderId: newOrder._id.toString() });
  } catch (error) {
    console.error("Razorpay Verify Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
