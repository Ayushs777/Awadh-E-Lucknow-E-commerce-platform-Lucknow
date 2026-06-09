"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Tag, Percent, DollarSign, ChevronDown, ChevronUp } from "lucide-react";
import { getCoupons, createCoupon, deleteCoupon, toggleCoupon } from "@/app/admin/actions";
import toast from "react-hot-toast";

interface NewCoupon {
  code: string;
  discountType: "percentage" | "flat";
  discountPercentage: string;
  discountFlat: string;
  expiryDate: string;
  minPurchaseAmount: string;
  usageLimit: string;
  description: string;
}

const emptyForm: NewCoupon = {
  code: "",
  discountType: "percentage",
  discountPercentage: "",
  discountFlat: "",
  expiryDate: "",
  minPurchaseAmount: "",
  usageLimit: "",
  description: "",
};

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newCoupon, setNewCoupon] = useState<NewCoupon>(emptyForm);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const data = await getCoupons();
      setCoupons(data);
    } catch (error) {
      toast.error("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code || !newCoupon.expiryDate) return;
    if (newCoupon.discountType === "percentage" && !newCoupon.discountPercentage) return;
    if (newCoupon.discountType === "flat" && !newCoupon.discountFlat) return;

    const loadingToast = toast.loading("Creating coupon...");
    try {
      await createCoupon({
        code: newCoupon.code.toUpperCase(),
        discountType: newCoupon.discountType,
        discountPercentage: newCoupon.discountType === "percentage" ? Number(newCoupon.discountPercentage) : undefined,
        discountFlat: newCoupon.discountType === "flat" ? Number(newCoupon.discountFlat) : undefined,
        expiryDate: new Date(newCoupon.expiryDate),
        minPurchaseAmount: Number(newCoupon.minPurchaseAmount) || 0,
        usageLimit: newCoupon.usageLimit ? Number(newCoupon.usageLimit) : null,
        usageCount: 0,
        description: newCoupon.description,
      });
      toast.success("Coupon created!", { id: loadingToast });
      setNewCoupon(emptyForm);
      setIsAdding(false);
      fetchCoupons();
    } catch (error) {
      toast.error("Failed. Code may already exist.", { id: loadingToast });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this coupon?")) return;
    const t = toast.loading("Deleting...");
    try {
      await deleteCoupon(id);
      toast.success("Deleted", { id: t });
      fetchCoupons();
    } catch {
      toast.error("Failed to delete", { id: t });
    }
  };

  const handleToggle = async (id: string, current: boolean) => {
    try {
      await toggleCoupon(id, !current);
      setCoupons((prev) => prev.map((c) => (c._id === id ? { ...c, isActive: !current } : c)));
    } catch {
      toast.error("Failed to toggle status");
    }
  };

  const inputClass =
    "w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-900 focus:ring-2 focus:ring-amber-900/10 transition-all";

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Coupons &amp; Offers</h1>
          <p className="text-stone-500">Create and manage discount codes for your customers.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-stone-800 cursor-pointer"
        >
          {isAdding ? <ChevronUp className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {isAdding ? "Cancel" : "Create Coupon"}
        </button>
      </div>

      {isAdding && (
        <div className="rounded-xl border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-200 px-6 py-4">
            <h2 className="font-semibold text-stone-900">New Coupon Code</h2>
          </div>
          <form onSubmit={handleCreate} className="p-6 flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Coupon Code</label>
                <input
                  required
                  placeholder="e.g. SUMMER50"
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  className={`${inputClass} uppercase tracking-widest font-mono font-bold`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Discount Type</label>
                <select
                  value={newCoupon.discountType}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as "percentage" | "flat" })}
                  className={inputClass}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
              </div>

              {newCoupon.discountType === "percentage" ? (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-stone-700">Discount Percentage (%)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="100"
                    placeholder="e.g. 20"
                    value={newCoupon.discountPercentage}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountPercentage: e.target.value })}
                    className={inputClass}
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-stone-700">Flat Discount (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 100"
                    value={newCoupon.discountFlat}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountFlat: e.target.value })}
                    className={inputClass}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Expiry Date</label>
                <input
                  type="date"
                  required
                  value={newCoupon.expiryDate}
                  onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Min Purchase Amount (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0 = No minimum"
                  value={newCoupon.minPurchaseAmount}
                  onChange={(e) => setNewCoupon({ ...newCoupon, minPurchaseAmount: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Usage Limit</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Unlimited"
                  value={newCoupon.usageLimit}
                  onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3 space-y-1.5">
                <label className="text-sm font-medium text-stone-700">Description</label>
                <input
                  required
                  value={newCoupon.description}
                  onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
                  placeholder="e.g. 20% off on all sarees above ₹999"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-stone-900 px-6 py-2 text-sm font-semibold text-white hover:bg-stone-800 transition-colors cursor-pointer"
              >
                Generate Coupon
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-52 rounded-xl bg-stone-100 animate-pulse" />
          ))
        ) : coupons.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed border-stone-300 p-12 text-center">
            <Tag className="mx-auto h-8 w-8 text-stone-400 mb-3" />
            <h3 className="font-semibold text-stone-900">No coupons yet</h3>
            <p className="mt-1 text-sm text-stone-500">Click &ldquo;Create Coupon&rdquo; to get started.</p>
          </div>
        ) : (
          coupons.map((coupon) => {
            const isExpired = new Date(coupon.expiryDate) < new Date();
            const usageLimitReached = coupon.usageLimit && coupon.usageCount >= coupon.usageLimit;

            return (
              <div
                key={coupon._id}
                className={`rounded-xl border ${
                  isExpired || usageLimitReached
                    ? "border-red-200 bg-red-50/60"
                    : coupon.isActive
                    ? "border-stone-200 bg-white"
                    : "border-stone-200 bg-stone-50 opacity-70"
                } p-6 shadow-sm flex flex-col justify-between transition-all`}
              >
                <div>
                  {/* Code & Badges */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-base font-bold tracking-widest text-stone-900 bg-stone-100 px-2 py-0.5 rounded">
                        {coupon.code}
                      </span>
                      {isExpired && (
                        <span className="text-[10px] font-bold uppercase bg-red-100 text-red-700 px-1.5 py-0.5 rounded">Expired</span>
                      )}
                      {usageLimitReached && !isExpired && (
                        <span className="text-[10px] font-bold uppercase bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">Limit Reached</span>
                      )}
                    </div>
                    <button
                      onClick={() => handleDelete(coupon._id)}
                      className="text-stone-300 hover:text-red-600 transition-colors cursor-pointer ml-2 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Discount Value */}
                  <div className="flex items-center gap-2 mb-2">
                    {coupon.discountType === "flat" ? (
                      <DollarSign className="h-5 w-5 text-amber-800" />
                    ) : (
                      <Percent className="h-5 w-5 text-amber-800" />
                    )}
                    <span className="text-2xl font-extrabold text-stone-900">
                      {coupon.discountType === "flat"
                        ? `₹${coupon.discountFlat} OFF`
                        : `${coupon.discountPercentage}% OFF`}
                    </span>
                  </div>

                  <p className="text-sm text-stone-500 leading-snug">{coupon.description}</p>
                </div>

                <div className="mt-4 pt-4 border-t border-stone-100 space-y-2">
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>Min Purchase</span>
                    <span className="font-semibold text-stone-700">₹{coupon.minPurchaseAmount || 0}</span>
                  </div>
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>Usage</span>
                    <span className="font-semibold text-stone-700">
                      {coupon.usageCount || 0}
                      {coupon.usageLimit ? ` / ${coupon.usageLimit}` : " (Unlimited)"}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>Expires</span>
                    <span className={`font-semibold ${isExpired ? "text-red-600" : "text-stone-700"}`}>
                      {new Date(coupon.expiryDate).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="text-xs font-medium text-stone-500">Active</span>
                    <button
                      onClick={() => handleToggle(coupon._id, coupon.isActive)}
                      className={`relative inline-flex h-5 w-9 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 cursor-pointer focus:outline-none ${
                        coupon.isActive ? "bg-green-500" : "bg-stone-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                          coupon.isActive ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
