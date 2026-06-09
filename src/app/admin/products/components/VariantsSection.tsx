"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";

interface Variant {
  size: string;
  color: string;
  price: string;
  stock: string;
  sku: string;
  image: string;
}

interface VariantsSectionProps {
  variants: Variant[];
  images: string[];
  productName: string;
  brandName: string;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onChange: (index: number, updatedVariant: Variant) => void;
}

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];

export default function VariantsSection({
  variants,
  images,
  productName,
  brandName,
  onAdd,
  onRemove,
  onChange,
}: VariantsSectionProps) {
  const handleFieldChange = (index: number, field: keyof Variant, value: string) => {
    const variant = variants[index];
    const updated = { ...variant, [field]: value };

    // Auto-generate SKU if size or color shifts
    if (field === "size" || field === "color") {
      const cleanBrand = brandName.substring(0, 3).toUpperCase().trim();
      const cleanName = productName.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, "") || "PROD";
      const cleanColor = updated.color.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, "") || "COL";
      const cleanSize = updated.size.toUpperCase();
      updated.sku = `${cleanBrand}-${cleanName}-${cleanColor}-${cleanSize}-${Math.floor(100 + Math.random() * 900)}`;
    }

    onChange(index, updated);
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm space-y-6">
      <div className="flex justify-between items-center border-b border-stone-100 pb-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Product Variants</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            At least 1 variant is required to save the product.
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:text-amber-950 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Variant
        </button>
      </div>

      {variants.length === 0 ? (
        <div className="border border-dashed border-red-200 rounded-lg p-8 bg-red-50/50 text-center text-red-800 text-sm font-medium">
          ⚠️ No variants defined. Please add at least 1 variant before you can save this product.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-stone-600">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-700 font-semibold">
                <th className="p-3">Size</th>
                <th className="p-3">Color</th>
                <th className="p-3">Override Price (₹)</th>
                <th className="p-3">Stock Count</th>
                <th className="p-3">Image Link</th>
                <th className="p-3">SKU</th>
                <th className="p-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {variants.map((v, index) => (
                <tr key={index} className="hover:bg-stone-50/50">
                  {/* Size select */}
                  <td className="p-2">
                    <select
                      value={v.size}
                      onChange={(e) => handleFieldChange(index, "size", e.target.value)}
                      className="rounded border border-stone-200 p-1.5 outline-none focus:border-stone-400 bg-white text-xs cursor-pointer"
                    >
                      {SIZE_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Color input */}
                  <td className="p-2">
                    <input
                      type="text"
                      required
                      value={v.color}
                      onChange={(e) => handleFieldChange(index, "color", e.target.value)}
                      placeholder="e.g. Pink"
                      className="w-24 rounded border border-stone-200 p-1.5 outline-none focus:border-stone-400 bg-white text-xs"
                    />
                  </td>

                  {/* Price override */}
                  <td className="p-2">
                    <input
                      type="number"
                      value={v.price}
                      onChange={(e) => handleFieldChange(index, "price", e.target.value)}
                      placeholder="Override Price"
                      className="w-28 rounded border border-stone-200 p-1.5 outline-none focus:border-stone-400 bg-white text-xs"
                    />
                  </td>

                  {/* Stock count */}
                  <td className="p-2">
                    <input
                      type="number"
                      required
                      min="0"
                      value={v.stock}
                      onChange={(e) => handleFieldChange(index, "stock", e.target.value)}
                      placeholder="e.g. 10"
                      className="w-20 rounded border border-stone-200 p-1.5 outline-none focus:border-stone-400 bg-white text-xs"
                    />
                  </td>

                  {/* Image select override */}
                  <td className="p-2">
                    <select
                      value={v.image || ""}
                      onChange={(e) => handleFieldChange(index, "image", e.target.value)}
                      className="rounded border border-stone-200 p-1.5 outline-none focus:border-stone-400 bg-white text-xs w-36 cursor-pointer"
                    >
                      <option value="">No Override</option>
                      {images.map((url, imgIdx) => (
                        <option key={url} value={url}>
                          Image {imgIdx + 1}
                        </option>
                      ))}
                    </select>
                    {v.image && (
                      <div className="relative h-8 w-6 mt-1 overflow-hidden rounded border border-stone-200">
                        <img src={v.image} alt="Swatch" className="h-full w-full object-cover" />
                      </div>
                    )}
                  </td>

                  {/* SKU string */}
                  <td className="p-2">
                    <input
                      type="text"
                      required
                      value={v.sku}
                      onChange={(e) => handleFieldChange(index, "sku", e.target.value)}
                      placeholder="Generated SKU"
                      className="w-48 rounded border border-stone-200 p-1.5 outline-none focus:border-stone-400 bg-stone-100 text-xs font-mono"
                    />
                  </td>

                  {/* Delete button */}
                  <td className="p-2 text-right">
                    <button
                      type="button"
                      onClick={() => onRemove(index)}
                      className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
