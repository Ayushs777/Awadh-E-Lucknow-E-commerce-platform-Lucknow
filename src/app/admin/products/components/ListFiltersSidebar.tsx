"use client";

import React from "react";
import { SlidersHorizontal, RefreshCw } from "lucide-react";

interface ListFiltersSidebarProps {
  categories: any[];
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  selectedSubcategory: string;
  setSelectedSubcategory: (val: string) => void;
  selectedBrand: string;
  setSelectedBrand: (val: string) => void;
  minPrice: string;
  setMinPrice: (val: string) => void;
  maxPrice: string;
  setMaxPrice: (val: string) => void;
  stockStatus: string;
  setStockStatus: (val: string) => void;
  productStatus: string;
  setProductStatus: (val: string) => void;
  onReset: () => void;
}

const BRANDS = ["Aura-e-Awadh", "Sabyasachi", "Manish Malhotra", "Fabindia", "Anokhi"];

export default function ListFiltersSidebar({
  categories,
  selectedCategory,
  setSelectedCategory,
  selectedSubcategory,
  setSelectedSubcategory,
  selectedBrand,
  setSelectedBrand,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  stockStatus,
  setStockStatus,
  productStatus,
  setProductStatus,
  onReset,
}: ListFiltersSidebarProps) {
  return (
    <aside className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm space-y-6 lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-stone-600" /> Filters
        </h3>
        <button
          onClick={onReset}
          className="text-xs text-amber-800 hover:text-amber-950 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" /> Clear All
        </button>
      </div>

      {/* Department Category */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Department</label>
        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setSelectedSubcategory(""); // Reset sub
          }}
          className="w-full text-xs rounded-md border border-stone-200 bg-stone-50 p-2 text-stone-900 cursor-pointer outline-none focus:border-stone-400"
        >
          <option value="">All Categories</option>
          {categories.filter(c => !c.parent).map(c => (
            <option key={c._id} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Subcategory */}
      {selectedCategory && (
        <div className="space-y-2 animate-fade-in">
          <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Subcategory</label>
          <select
            value={selectedSubcategory}
            onChange={(e) => setSelectedSubcategory(e.target.value)}
            className="w-full text-xs rounded-md border border-stone-200 bg-stone-50 p-2 text-stone-900 cursor-pointer outline-none focus:border-stone-400"
          >
            <option value="">All Subcategories</option>
            {(() => {
              const rootDoc = categories.find(c => c.name === selectedCategory && !c.parent);
              return rootDoc 
                ? categories
                    .filter(c => {
                      const pId = c.parent && typeof c.parent === 'object' ? c.parent._id : c.parent;
                      return pId === rootDoc._id;
                    })
                    .map(c => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))
                : null;
            })()}
          </select>
        </div>
      )}

      {/* Brand */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Brand</label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full text-xs rounded-md border border-stone-200 bg-stone-50 p-2 text-stone-900 cursor-pointer outline-none focus:border-stone-400"
        >
          <option value="">All Brands</option>
          {BRANDS.map(b => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      {/* Price Range Filter */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Price Range (₹)</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full text-xs rounded border border-stone-200 p-2 bg-stone-50 text-stone-900 outline-none"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full text-xs rounded border border-stone-200 p-2 bg-stone-50 text-stone-900 outline-none"
          />
        </div>
      </div>

      {/* Stock Availability */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Stock Availability</label>
        <div className="flex flex-col gap-1.5 text-xs text-stone-600">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="stockStatus"
              checked={stockStatus === ""}
              onChange={() => setStockStatus("")}
              className="text-amber-800 focus:ring-amber-800"
            />
            All stock levels
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="stockStatus"
              checked={stockStatus === "in_stock"}
              onChange={() => setStockStatus("in_stock")}
              className="text-amber-800 focus:ring-amber-800"
            />
            In Stock (&gt; 0)
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="stockStatus"
              checked={stockStatus === "out_stock"}
              onChange={() => setStockStatus("out_stock")}
              className="text-amber-800 focus:ring-amber-800"
            />
            Out of Stock (0)
          </label>
        </div>
      </div>

      {/* Product Status */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Product Status</label>
        <div className="flex flex-col gap-1.5 text-xs text-stone-600">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="productStatus"
              checked={productStatus === ""}
              onChange={() => setProductStatus("")}
              className="text-amber-800 focus:ring-amber-800"
            />
            All states
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="productStatus"
              checked={productStatus === "Active"}
              onChange={() => setProductStatus("Active")}
              className="text-amber-800 focus:ring-amber-800"
            />
            Active (In Stock)
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="productStatus"
              checked={productStatus === "Draft"}
              onChange={() => setProductStatus("Draft")}
              className="text-amber-800 focus:ring-amber-800"
            />
            Draft
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="productStatus"
              checked={productStatus === "Out of Stock"}
              onChange={() => setProductStatus("Out of Stock")}
              className="text-amber-800 focus:ring-amber-800"
            />
            Out of Stock
          </label>
        </div>
      </div>
    </aside>
  );
}
