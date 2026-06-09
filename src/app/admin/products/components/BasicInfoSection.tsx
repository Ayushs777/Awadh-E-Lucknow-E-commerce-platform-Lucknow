"use client";

import React from "react";

interface BasicInfoSectionProps {
  formData: {
    name: string;
    slug: string;
    brand: string;
    gender: string;
    category: string;
    subcategory: string;
    productType: string;
    status?: string;
    tags?: string;
  };
  categories: any[];
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}

const GENDER_OPTIONS = ["Women", "Men", "Kids", "Unisex"];

export default function BasicInfoSection({
  formData,
  categories,
  onChange,
}: BasicInfoSectionProps) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm space-y-6">
      <h2 className="text-lg font-semibold border-b border-stone-100 pb-3 text-stone-900">
        Basic Information
      </h2>
      
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Product Name */}
        <div className="sm:col-span-2 space-y-2">
          <label htmlFor="name" className="text-sm font-semibold text-stone-700">
            Product Name
          </label>
          <input
            id="name"
            name="name"
            required
            value={formData.name}
            onChange={onChange}
            placeholder="e.g., Noor Chikankari Suit Kurti"
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400"
          />
        </div>

        {/* Slug URL */}
        <div className="space-y-2">
          <label htmlFor="slug" className="text-sm font-semibold text-stone-700">
            Slug URL (Auto)
          </label>
          <input
            id="slug"
            name="slug"
            required
            value={formData.slug}
            onChange={onChange}
            placeholder="Auto-generated slug"
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400"
          />
        </div>

        {/* Brand */}
        <div className="space-y-2">
          <label htmlFor="brand" className="text-sm font-semibold text-stone-700">
            Brand
          </label>
          <input
            id="brand"
            name="brand"
            required
            value={formData.brand}
            onChange={onChange}
            placeholder="e.g., Aura-e-Awadh"
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400"
          />
        </div>

        {/* Gender */}
        <div className="space-y-2">
          <label htmlFor="gender" className="text-sm font-semibold text-stone-700">
            Gender Selection
          </label>
          <select
            id="gender"
            name="gender"
            required
            value={formData.gender}
            onChange={onChange}
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 cursor-pointer text-stone-900"
          >
            {GENDER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Status (Optional dropdown) */}
        {formData.status !== undefined && (
          <div className="space-y-2">
            <label htmlFor="status" className="text-sm font-semibold text-stone-700">
              Product Status
            </label>
            <select
              id="status"
              name="status"
              required
              value={formData.status}
              onChange={onChange}
              className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 cursor-pointer text-stone-900"
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        )}

        {/* Category Select */}
        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-semibold text-stone-700">
            Category
          </label>
          <select
            id="category"
            name="category"
            required
            value={formData.category}
            onChange={onChange}
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 cursor-pointer text-stone-900"
          >
            <option value="">Select Category</option>
            {categories
              .filter((cat) => !cat.parent)
              .map((cat) => (
                <option key={cat._id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
          </select>
        </div>

        {/* Subcategory Select / Input */}
        <div className="space-y-2">
          <label htmlFor="subcategory" className="text-sm font-semibold text-stone-700">
            Subcategory
          </label>
          {(() => {
            const selectedRootDoc = categories.find((c) => c.name === formData.category && !c.parent);
            const subCats = selectedRootDoc
              ? categories.filter((c) => {
                  const parentId = c.parent && typeof c.parent === "object" ? c.parent._id : c.parent;
                  return parentId === selectedRootDoc._id;
                })
              : [];

            if (formData.category && subCats.length > 0) {
              return (
                <select
                  id="subcategory"
                  name="subcategory"
                  required
                  value={formData.subcategory}
                  onChange={onChange}
                  className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 cursor-pointer text-stone-900"
                >
                  <option value="">Select Subcategory</option>
                  {subCats.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              );
            }

            return (
              <input
                id="subcategory"
                name="subcategory"
                value={formData.subcategory}
                onChange={onChange}
                placeholder="e.g. Men, Women, Accessories"
                className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 text-stone-900"
              />
            );
          })()}
        </div>

        {/* Product Type Select / Input */}
        <div className="space-y-2">
          <label htmlFor="productType" className="text-sm font-semibold text-stone-700">
            Product Type
          </label>
          {(() => {
            const selectedRootDoc = categories.find((c) => c.name === formData.category && !c.parent);
            const selectedSubDoc = selectedRootDoc
              ? categories.find((c) => {
                  const parentId = c.parent && typeof c.parent === "object" ? c.parent._id : c.parent;
                  return c.name === formData.subcategory && parentId === selectedRootDoc._id;
                })
              : null;

            const prodTypes = selectedSubDoc
              ? categories.filter((c) => {
                  const parentId = c.parent && typeof c.parent === "object" ? c.parent._id : c.parent;
                  return parentId === selectedSubDoc._id;
                })
              : [];

            if (formData.category && formData.subcategory && prodTypes.length > 0) {
              return (
                <select
                  id="productType"
                  name="productType"
                  required
                  value={formData.productType}
                  onChange={onChange}
                  className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 cursor-pointer text-stone-900"
                >
                  <option value="">Select Type</option>
                  {prodTypes.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              );
            }

            return (
              <input
                id="productType"
                name="productType"
                value={formData.productType}
                onChange={onChange}
                placeholder="e.g. T-Shirt, Saree, Dress"
                className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 text-stone-900"
              />
            );
          })()}
        </div>

        {/* Search Tags */}
        <div className="sm:col-span-2 lg:col-span-3 space-y-2">
          <label htmlFor="tags" className="text-sm font-semibold text-stone-700">
            Search Tags / Keywords (comma-separated)
          </label>
          <input
            id="tags"
            name="tags"
            value={formData.tags || ""}
            onChange={onChange}
            placeholder="e.g. chikankari, kurti, cotton, summer, wedding"
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none transition-colors focus:border-stone-400 focus:bg-white focus:ring-1 focus:ring-stone-400 text-stone-900"
          />
        </div>
      </div>
    </div>
  );
}
