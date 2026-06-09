import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount, orderId } = body;

    return NextResponse.json({
      id: `pay_mock_${orderId || Date.now()}`,
      amount,
      status: "captured",
      method: "card",
      razorpay_payment_id: `pay_mock_${orderId || Date.now()}`,
      razorpay_order_id: orderId || `order_mock_${Date.now()}`,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
