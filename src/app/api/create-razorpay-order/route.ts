import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import connectToDatabase from "@/lib/mongodb";
import { auth } from "@clerk/nextjs/server";
import { validateCouponForSubtotal } from "@/lib/coupon";
import { validateAndBuildOrderItems } from "@/lib/inventory";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized: Please sign in." }, { status: 401 });
    }

    const { items, couponCode } = await req.json();

    if (!items || !Array.isArray(items)) {
      return NextResponse.json({ error: "Invalid items in request" }, { status: 400 });
    }

    await connectToDatabase();

    const itemResult = await validateAndBuildOrderItems(items);
    if (!itemResult.ok) {
      return NextResponse.json({ error: itemResult.error }, { status: 400 });
    }

    let finalTotal = itemResult.subtotal;

    if (couponCode) {
      const couponResult = await validateCouponForSubtotal(couponCode, itemResult.subtotal);
      if (!couponResult.ok) {
        return NextResponse.json({ error: couponResult.error }, { status: 400 });
      }
      finalTotal = couponResult.discount.finalTotal;
    }

    finalTotal = Math.round(finalTotal);

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Razorpay keys not configured on server." }, { status: 500 });
    }
    console.log("Razorpay Keys:", keyId, keySecret.substring(0, 4) + "...");

    const instance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const options = {
      amount: Math.round(finalTotal * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await instance.orders.create(options);

    if (!order) {
      return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Razorpay Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
