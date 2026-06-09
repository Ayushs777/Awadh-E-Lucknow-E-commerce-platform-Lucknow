import connectToDatabase from "@/lib/mongodb";
import { Coupon } from "@/models/Coupon";
import { TicketPercent, Copy, CheckCircle2 } from "lucide-react";
import CopyButton from "./CopyButton";

export const metadata = {
  title: "Coupons & Offers | Aura-e-Awadh",
};

export const dynamic = "force-dynamic";

export default async function CouponsPage() {
  let coupons: Array<{
    _id: string;
    code: string;
    description: string;
    discountType: string;
    discountPercentage?: number;
    discountFlat?: number;
    minPurchaseAmount: number;
    expiryDate: string;
  }> = [];

  try {
    await connectToDatabase();
    const rawCoupons = await Coupon.find({ isActive: true }).sort({ createdAt: -1 }).lean();
    coupons = rawCoupons.map((c: any) => ({
    ...c,
    _id: c._id.toString(),
    expiryDate: c.expiryDate.toISOString(),
    }));
  } catch (error) {
    console.error("Failed to load coupons:", error);
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
          Coupons & Offers
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Exclusive discounts available for your next purchase.
        </p>
      </div>

      {coupons.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 py-24 text-center">
          <TicketPercent className="h-12 w-12 text-stone-400 mb-4" />
          <h3 className="text-lg font-semibold text-stone-950">No active offers right now</h3>
          <p className="mt-1 text-sm text-stone-500">
            Check back later for seasonal discounts and special promotions.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {coupons.map((coupon) => (
            <div
              key={coupon._id}
              className="relative overflow-hidden rounded-2xl border-2 border-stone-200 bg-white"
            >
              {/* Ticket cutouts */}
              <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-r-2 border-stone-200 bg-white" />
              <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border-l-2 border-stone-200 bg-white" />
              
              <div className="flex flex-col border-b-2 border-dashed border-stone-200 p-6 sm:flex-row sm:items-center sm:gap-6">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                  <span className="text-xl font-black">
                    {coupon.discountType === "flat"
                      ? `₹${coupon.discountFlat}`
                      : `${coupon.discountPercentage}%`}
                  </span>
                </div>
                <div className="mt-4 sm:mt-0 flex-1">
                  <h3 className="text-lg font-bold text-stone-950 font-mono tracking-wider mb-1">
                    {coupon.code}
                  </h3>
                  <p className="text-sm font-medium text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Valid Offer
                  </p>
                </div>
              </div>

              <div className="bg-stone-50 p-6 flex flex-col justify-between h-full">
                <div>
                  <p className="text-sm text-stone-600 mb-2">
                    {coupon.description}
                  </p>
                  {coupon.minPurchaseAmount > 0 && (
                    <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-4">
                      Min. Purchase: ₹{coupon.minPurchaseAmount.toLocaleString()}
                    </p>
                  )}
                  <p className="text-xs text-stone-400">
                    Expires: {new Date(coupon.expiryDate).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="mt-6">
                  <CopyButton code={coupon.code} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
