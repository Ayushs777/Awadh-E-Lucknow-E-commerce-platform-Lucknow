"use client";

import React from "react";

interface PricingSectionProps {
  price: string;
  comparePrice: string;
  gstRate: number | string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

export default function PricingSection({
  price,
  comparePrice,
  gstRate,
  onChange,
}: PricingSectionProps) {
  const discountPercent =
    price && comparePrice
      ? Math.round(
          ((Number(comparePrice) - Number(price)) / Number(comparePrice)) * 100
        )
      : 0;

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm space-y-6">
      <h2 className="text-lg font-semibold border-b border-stone-100 pb-3 text-stone-900">
        Pricing & Tax Details
      </h2>
      
      <div className="grid gap-6 sm:grid-cols-3">
        {/* Selling Price */}
        <div className="space-y-2">
          <label htmlFor="price" className="text-sm font-semibold text-stone-700">
            Base Selling Price (₹)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            required
            min="0"
            value={price}
            onChange={onChange}
            placeholder="e.g. 1899"
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 text-stone-950"
          />
        </div>

        {/* Compare Price */}
        <div className="space-y-2">
          <label htmlFor="comparePrice" className="text-sm font-semibold text-stone-700">
            Compare at Price (₹)
          </label>
          <input
            id="comparePrice"
            name="comparePrice"
            type="number"
            min="0"
            value={comparePrice}
            onChange={onChange}
            placeholder="e.g. 2999"
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 text-stone-950"
          />
        </div>

        {/* GST Rate Dropdown */}
        <div className="space-y-2">
          <label htmlFor="gstRate" className="text-sm font-semibold text-stone-700">
            GST Rate (%)
          </label>
          <select
            id="gstRate"
            name="gstRate"
            value={gstRate}
            onChange={onChange}
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 cursor-pointer text-stone-950"
          >
            <option value="0">0% (GST Exempted)</option>
            <option value="5">5% (GST)</option>
            <option value="12">12% (GST)</option>
            <option value="18">18% (GST)</option>
          </select>
        </div>
      </div>

      {/* Discount Overlay */}
      {discountPercent > 0 && (
        <div className="rounded-md bg-emerald-50 px-4 py-2 border border-emerald-100 text-sm font-bold text-emerald-800 inline-block">
          Computed Discount: {discountPercent}% OFF
        </div>
      )}
    </div>
  );
}
