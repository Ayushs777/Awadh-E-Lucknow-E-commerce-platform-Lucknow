"use client";

import Link from "next/link";
import Script from "next/script";
import { CheckCircle2, CreditCard, MapPin, Loader2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import toast from "react-hot-toast";
import { createOrderRecord, validateCouponAction } from "./actions";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

type AppliedCoupon = {
  code: string;
  discountType: "percentage" | "flat";
  discountPercentage?: number;
  discountFlat?: number;
  discountAmount: number;
};

function getOrCreateIdempotencyKey(): string {
  const key = "checkout-idempotency-key";
  const existing = sessionStorage.getItem(key);
  if (existing) return existing;
  const created = crypto.randomUUID();
  sessionStorage.setItem(key, created);
  return created;
}

function clearIdempotencyKey() {
  sessionStorage.removeItem("checkout-idempotency-key");
}

export default function CheckoutPageInner({ defaultEmail }: { defaultEmail: string }) {
  const { items, clearCart, getTotalPrice } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const subtotal = getTotalPrice();
  const discountAmount = appliedCoupon?.discountAmount ?? 0;
  const total = subtotal - discountAmount;

  async function handleApplyCoupon(e: React.MouseEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsValidatingCoupon(true);
    try {
      const res = await validateCouponAction(couponInput, subtotal);
      if (res.success && res.discountAmount !== undefined) {
        setAppliedCoupon({
          code: res.code as string,
          discountType: res.discountType as "percentage" | "flat",
          discountPercentage: res.discountPercentage,
          discountFlat: res.discountFlat,
          discountAmount: res.discountAmount,
        });
        toast.success(`Coupon "${res.code?.toUpperCase()}" applied successfully!`);
        setCouponInput("");
      } else {
        toast.error(res.error || "Failed to apply coupon.");
      }
    } catch {
      toast.error("Error validating coupon.");
    } finally {
      setIsValidatingCoupon(false);
    }
  }

  function handleRemoveCoupon(e: React.MouseEvent) {
    e.preventDefault();
    setAppliedCoupon(null);
    toast.success("Coupon removed.");
  }

  function finishOrder(orderId: string) {
    setPlacedOrderId(orderId);
    setSubmitted(true);
    clearCart();
    clearIdempotencyKey();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isProcessing) return;
    setIsProcessing(true);

    const formData = new FormData(event.currentTarget);
    const idempotencyKey = getOrCreateIdempotencyKey();
    const orderData = {
      customerName: `${formData.get("firstName")} ${formData.get("lastName")}`,
      customerEmail: formData.get("email") as string,
      customerPhone: formData.get("phone") as string,
      shippingAddress: formData.get("address") as string,
      city: formData.get("city") as string,
      pinCode: formData.get("pinCode") as string,
      items,
      total,
      paymentMethod: formData.get("payment") as "COD" | "Razorpay",
      status: "Pending" as const,
      couponCode: appliedCoupon?.code || undefined,
      idempotencyKey,
    };

    if (orderData.paymentMethod === "COD") {
      try {
        const res = await createOrderRecord(orderData);
        if (res.success) {
          finishOrder(res.orderId as string);
          toast.success("Order placed successfully!");
        } else {
          toast.error(res.error || "Failed to place order.");
        }
      } catch {
        toast.error("An error occurred.");
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    if (!window.Razorpay) {
      toast.error("Payment system is loading. Please try again in a moment.");
      setIsProcessing(false);
      return;
    }

    try {
      const res = await fetch("/api/create-razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: orderData.items, couponCode: orderData.couponCode }),
      });

      const order = await res.json();

      if (!res.ok) {
        throw new Error(order.error || "Failed to initiate payment");
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "Aura-e-Awadh",
        description: "Payment for Order",
        order_id: order.id,
        handler: async function (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                orderData,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              finishOrder(verifyData.orderId as string);
              toast.success("Payment verified and order placed successfully!");
            } else {
              toast.error(
                verifyData.error || "Payment successful but verification failed. Contact support."
              );
            }
          } catch {
            toast.error("An error occurred while verifying your payment.");
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          },
        },
        prefill: {
          name: orderData.customerName,
          email: orderData.customerEmail,
          contact: orderData.customerPhone,
        },
        theme: {
          color: "#78350f",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on("payment.failed", function (response: { error: { description: string } }) {
        toast.error(`Payment Failed: ${response.error.description}`);
        setIsProcessing(false);
      });
      paymentObject.open();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Payment initiation failed";
      toast.error(message);
      setIsProcessing(false);
    }
  }

  if (!mounted) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse bg-stone-100" />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <CheckCircle2 className="h-16 w-16 text-emerald-600" />
        <h1 className="mt-6 text-3xl font-semibold text-stone-950 sm:text-4xl">
          Order placed successfully!
        </h1>
        {placedOrderId && (
          <p className="mt-4 text-sm font-semibold text-stone-800">
            Order ID: <span className="font-mono text-amber-800">{placedOrderId}</span>
          </p>
        )}
        <p className="mt-4 text-sm leading-7 text-stone-600">
          Thank you for shopping with Aura-e-Awadh. Your order has been recorded.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/profile/orders"
            className="bg-stone-950 px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-900"
          >
            View Order History
          </Link>
          <Link
            href="/"
            className="border border-stone-300 px-7 py-4 text-sm font-bold text-stone-800 transition hover:bg-stone-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const couponLabel = appliedCoupon
    ? appliedCoupon.discountType === "flat"
      ? `${appliedCoupon.code} (₹${appliedCoupon.discountFlat} OFF)`
      : `${appliedCoupon.code} (${appliedCoupon.discountPercentage}% OFF)`
    : "";

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
            Secure Checkout
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal text-stone-950 sm:text-4xl">
            Complete Your Order
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="border border-dashed border-stone-300 bg-stone-50 px-6 py-16 text-center">
            <h2 className="text-xl font-semibold text-stone-950">Your cart is empty</h2>
            <p className="mt-2 text-sm text-stone-600">
              Add an item to your cart before starting checkout.
            </p>
            <Link
              href="/"
              className="mt-7 inline-flex bg-stone-950 px-7 py-4 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-amber-900"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
            <form onSubmit={handleSubmit} className="space-y-8">
              <section className="border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-amber-800" />
                  <h2 className="text-xl font-semibold text-stone-950">Shipping Details</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-semibold text-stone-700">
                    First Name
                    <input
                      required
                      name="firstName"
                      className="w-full border border-stone-300 px-4 py-3 font-normal outline-none transition focus:border-amber-800"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-semibold text-stone-700">
                    Last Name
                    <input
                      required
                      name="lastName"
                      className="w-full border border-stone-300 px-4 py-3 font-normal outline-none transition focus:border-amber-800"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-semibold text-stone-700 sm:col-span-2">
                    Address
                    <input
                      required
                      name="address"
                      className="w-full border border-stone-300 px-4 py-3 font-normal outline-none transition focus:border-amber-800"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-semibold text-stone-700">
                    City
                    <input
                      required
                      name="city"
                      className="w-full border border-stone-300 px-4 py-3 font-normal outline-none transition focus:border-amber-800"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-semibold text-stone-700">
                    PIN Code
                    <input
                      required
                      name="pinCode"
                      inputMode="numeric"
                      className="w-full border border-stone-300 px-4 py-3 font-normal outline-none transition focus:border-amber-800"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-semibold text-stone-700">
                    Phone
                    <input
                      required
                      name="phone"
                      inputMode="tel"
                      className="w-full border border-stone-300 px-4 py-3 font-normal outline-none transition focus:border-amber-800"
                    />
                  </label>
                  <label className="space-y-2 text-sm font-semibold text-stone-700">
                    Email
                    <input
                      required
                      name="email"
                      type="email"
                      defaultValue={defaultEmail}
                      className="w-full border border-stone-300 px-4 py-3 font-normal outline-none transition focus:border-amber-800"
                    />
                  </label>
                </div>
              </section>

              <section className="border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-amber-800" />
                  <h2 className="text-xl font-semibold text-stone-950">Payment Method</h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center gap-3 border border-stone-300 px-4 py-4 text-sm font-semibold text-stone-800 transition hover:border-amber-800">
                    <input type="radio" name="payment" value="Razorpay" defaultChecked />
                    Online Payment (Razorpay)
                  </label>
                  <label className="flex cursor-pointer items-center gap-3 border border-stone-300 px-4 py-4 text-sm font-semibold text-stone-800 transition hover:border-amber-800">
                    <input type="radio" name="payment" value="COD" />
                    Cash on Delivery
                  </label>
                </div>
              </section>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full flex justify-center items-center gap-2 bg-stone-950 px-7 py-4 text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-900 disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {isProcessing && <Loader2 className="h-5 w-5 animate-spin" />}
                {isProcessing ? "Processing..." : "Place Order"}
              </button>
            </form>

            <aside className="h-fit border border-stone-200 bg-stone-50 p-6 lg:sticky lg:top-28">
              <h2 className="text-xl font-semibold text-stone-950">Order Summary</h2>

              <div className="mt-6 space-y-4">
                {items.map((item) => {
                  const itemKey = `${item.id}-${item.selectedSize || "default"}-${item.selectedColor || "default"}`;
                  return (
                    <div key={itemKey} className="flex justify-between gap-4 text-sm">
                      <div className="flex flex-col min-w-0">
                        <span className="text-stone-600 truncate">
                          {item.name} x {item.quantity}
                        </span>
                        {(item.selectedSize || item.selectedColor) && (
                          <span className="text-xs text-stone-400 mt-0.5">
                            {[
                              item.selectedSize && `Size: ${item.selectedSize}`,
                              item.selectedColor && `Color: ${item.selectedColor}`,
                            ]
                              .filter(Boolean)
                              .join(" | ")}
                          </span>
                        )}
                      </div>
                      <span className="font-semibold text-stone-950 shrink-0">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-stone-200 pt-5">
                <h3 className="text-sm font-semibold text-stone-900">Promo Code</h3>
                {appliedCoupon ? (
                  <div className="mt-2 flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded px-3 py-2 text-xs">
                    <span className="font-bold text-emerald-800 uppercase">{couponLabel}</span>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-stone-400 hover:text-red-600 font-bold transition cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="h-9 w-full rounded border border-stone-300 bg-white px-3 py-2 text-xs uppercase outline-none focus:border-stone-400"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={isValidatingCoupon || !couponInput.trim()}
                      className="h-9 rounded bg-stone-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-900 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      {isValidatingCoupon ? "Checking..." : "Apply"}
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-3 border-t border-stone-200 pt-5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-stone-950">{formatCurrency(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-stone-600">
                    <span>Discount</span>
                    <span className="font-semibold text-red-600">-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-emerald-700">Free</span>
                </div>
                <div className="flex justify-between pt-3 text-lg font-bold text-stone-950 border-t border-dashed border-stone-200 mt-2">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
