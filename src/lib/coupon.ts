import { Coupon } from "@/models/Coupon";

export interface CouponDiscountResult {
  discountAmount: number;
  finalTotal: number;
  discountType: "percentage" | "flat";
  discountPercentage?: number;
  discountFlat?: number;
}

export function computeCouponDiscount(
  coupon: {
    discountType: "percentage" | "flat";
    discountPercentage?: number;
    discountFlat?: number;
  },
  subtotal: number
): number {
  if (coupon.discountType === "flat") {
    return Math.min(coupon.discountFlat || 0, subtotal);
  }
  return Math.round((subtotal * (coupon.discountPercentage || 0)) / 100);
}

export async function validateCouponForSubtotal(
  code: string,
  subtotal: number
): Promise<
  | { ok: true; coupon: typeof Coupon.prototype; discount: CouponDiscountResult }
  | { ok: false; error: string }
> {
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) {
    return { ok: false, error: "Coupon code not found or inactive." };
  }

  const isExpired = new Date(coupon.expiryDate) < new Date();
  if (isExpired) {
    return { ok: false, error: "This coupon code has expired." };
  }

  const usageLimitReached =
    coupon.usageLimit !== null &&
    coupon.usageLimit !== undefined &&
    coupon.usageCount >= coupon.usageLimit;
  if (usageLimitReached) {
    return { ok: false, error: "This coupon code has reached its usage limit." };
  }

  const minAmount = coupon.minPurchaseAmount || 0;
  if (subtotal < minAmount) {
    return {
      ok: false,
      error: `Minimum purchase of ₹${minAmount} required for this coupon.`,
    };
  }

  const discountAmount = computeCouponDiscount(coupon, subtotal);
  return {
    ok: true,
    coupon,
    discount: {
      discountAmount,
      finalTotal: Math.round(subtotal - discountAmount),
      discountType: coupon.discountType,
      discountPercentage: coupon.discountPercentage,
      discountFlat: coupon.discountFlat,
    },
  };
}
