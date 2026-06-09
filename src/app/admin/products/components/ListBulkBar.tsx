"use client";

import React from "react";

interface ListBulkBarProps {
  selectedIds: string[];
  categories: any[];
  bulkActionType: string;
  setBulkActionType: (val: string) => void;
  bulkStatusValue: string;
  setBulkStatusValue: (val: string) => void;
  bulkDiscountValue: string;
  setBulkDiscountValue: (val: string) => void;
  bulkCategoryValue: string;
  setBulkCategoryValue: (val: string) => void;
  onApply: () => void;
  isBulkLoading: boolean;
}

export default function ListBulkBar({
  selectedIds,
  categories,
  bulkActionType,
  setBulkActionType,
  bulkStatusValue,
  setBulkStatusValue,
  bulkDiscountValue,
  setBulkDiscountValue,
  bulkCategoryValue,
  setBulkCategoryValue,
  onApply,
  isBulkLoading,
}: ListBulkBarProps) {
  if (selectedIds.length === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-amber-200 bg-amber-50/50 shadow-sm animate-fade-in">
      <div className="text-xs font-semibold text-amber-900">
        Selected <span className="font-bold text-base">{selectedIds.length}</span> products for bulk edit:
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={bulkActionType}
          onChange={(e) => setBulkActionType(e.target.value)}
          className="rounded-lg border border-amber-300 bg-white p-1.5 text-xs text-stone-800 cursor-pointer outline-none"
        >
          <option value="">Choose Bulk Action</option>
          <option value="status">Change Status</option>
          <option value="discount">Apply Discount %</option>
          <option value="category">Assign Category</option>
          <option value="delete">Delete Selected</option>
        </select>

        {/* Sub-inputs based on bulk selection */}
        {bulkActionType === "status" && (
          <select
            value={bulkStatusValue}
            onChange={(e) => setBulkStatusValue(e.target.value)}
            className="rounded-lg border border-amber-300 bg-white p-1.5 text-xs text-stone-800 outline-none"
          >
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
          </select>
        )}

        {bulkActionType === "discount" && (
          <input
            type="number"
            min="1"
            max="100"
            placeholder="e.g. 10%"
            value={bulkDiscountValue}
            onChange={(e) => setBulkDiscountValue(e.target.value)}
            className="w-16 rounded-lg border border-amber-300 bg-white p-1 text-xs text-stone-900 outline-none text-center"
          />
        )}

        {bulkActionType === "category" && (
          <select
            value={bulkCategoryValue}
            onChange={(e) => setBulkCategoryValue(e.target.value)}
            className="rounded-lg border border-amber-300 bg-white p-1.5 text-xs text-stone-800 outline-none cursor-pointer"
          >
            <option value="">Select Category</option>
            {categories.filter((c) => !c.parent).map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        )}

        {bulkActionType && (
          <button
            type="button"
            onClick={onApply}
            disabled={isBulkLoading}
            className="rounded-lg bg-amber-800 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-950 transition-colors shadow cursor-pointer disabled:opacity-50"
          >
            Apply
          </button>
        )}
      </div>
    </div>
  );
}
