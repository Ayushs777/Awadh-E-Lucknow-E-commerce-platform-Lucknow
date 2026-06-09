"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, ChevronUp, Edit2, Copy, Eye, Trash2, Layers } from "lucide-react";

interface ListTableRowProps {
  product: any;
  isSelected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ListTableRow({
  product,
  isSelected,
  onSelect,
  onDuplicate,
  onDelete,
}: ListTableRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasVariants = product.variants && product.variants.length > 0;

  const getPriceRange = () => {
    if (product.variants && product.variants.length > 0) {
      const prices = product.variants
        .map((v: any) => (v.price !== undefined && v.price !== null) ? Number(v.price) : product.price)
        .filter((p: number) => !isNaN(p));
      
      if (prices.length > 0) {
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        if (min === max) return `₹${min.toLocaleString("en-IN")}`;
        return `₹${min.toLocaleString("en-IN")} - ₹${max.toLocaleString("en-IN")}`;
      }
    }
    return `₹${product.price.toLocaleString("en-IN")}`;
  };

  const getStatusBadge = () => {
    if (product.stock <= 0) {
      return (
        <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800 shadow-sm">
          Out of Stock
        </span>
      );
    }

    const status = product.status || "Active";
    if (status === "Active") {
      return (
        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 shadow-sm">
          Active
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-semibold text-yellow-800 shadow-sm">
          Draft
        </span>
      );
    }
  };

  return (
    <>
      <tr className={`transition-colors hover:bg-stone-50/50 group ${isSelected ? 'bg-amber-50/20' : ''}`}>
        {/* Checkbox */}
        <td className="px-6 py-4 align-middle">
          <input 
            type="checkbox"
            checked={isSelected}
            onChange={(e) => onSelect(product._id, e.target.checked)}
            className="rounded border-stone-300 text-amber-800 focus:ring-amber-800 h-4 w-4 cursor-pointer"
          />
        </td>

        {/* Details Toggle */}
        <td className="px-6 py-4 align-middle">
          {hasVariants ? (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="rounded border border-stone-200 bg-stone-50 p-1 hover:bg-stone-100 transition-colors cursor-pointer text-stone-600"
            >
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          ) : (
            <span className="text-stone-300 shrink-0 select-none">-</span>
          )}
        </td>

        {/* Product Details */}
        <td className="px-6 py-4 align-middle">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-100 relative">
              {product.image && (
                <Image 
                  src={product.image} 
                  alt={product.name} 
                  fill
                  loading="lazy"
                  className="object-cover"
                />
              )}
            </div>
            <div>
              <div className="font-semibold text-stone-900 max-w-[200px] truncate" title={product.name}>
                {product.name}
              </div>
              <div className="text-[10px] text-stone-400 font-mono mt-0.5">
                {product.slug}
              </div>
            </div>
          </div>
        </td>

        {/* Category */}
        <td className="px-6 py-4 align-middle whitespace-nowrap">
          <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
            {product.category}
          </span>
        </td>

        {/* Brand */}
        <td className="px-6 py-4 align-middle text-stone-700 whitespace-nowrap">
          {product.brand}
        </td>

        {/* Price */}
        <td className="px-6 py-4 align-middle text-right font-bold text-stone-950 whitespace-nowrap">
          {getPriceRange()}
        </td>

        {/* Stock */}
        <td className="px-6 py-4 align-middle text-center whitespace-nowrap">
          <div className="font-semibold text-stone-900">{product.stock} units</div>
          {hasVariants && (
            <div className="text-[10px] text-amber-800 font-bold mt-0.5">
              {product.variants.length} variants
            </div>
          )}
        </td>

        {/* Status */}
        <td className="px-6 py-4 align-middle whitespace-nowrap">
          {getStatusBadge()}
        </td>

        {/* Actions */}
        <td className="px-6 py-4 align-middle text-right whitespace-nowrap">
          <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <Link 
              href={`/admin/products/${product._id}`}
              className="rounded-md p-1.5 text-stone-500 hover:bg-stone-150 hover:text-stone-900 transition-colors"
              title="Edit Product"
            >
              <Edit2 className="h-4 w-4" />
            </Link>
            <button 
              onClick={() => onDuplicate(product._id)}
              className="rounded-md p-1.5 text-stone-500 hover:bg-stone-150 hover:text-stone-900 transition-colors cursor-pointer"
              title="Duplicate Product"
            >
              <Copy className="h-4 w-4" />
            </button>
            <Link 
              href={`/product/${product.slug}`}
              target="_blank"
              className="rounded-md p-1.5 text-stone-500 hover:bg-stone-150 hover:text-stone-900 transition-colors"
              title="View on Storefront"
            >
              <Eye className="h-4 w-4" />
            </Link>
            <button 
              onClick={() => onDelete(product._id)}
              className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
              title="Delete Product"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </td>
      </tr>

      {/* Expandable Variant Sub-table */}
      {hasVariants && isExpanded && (
        <tr>
          <td colSpan={9} className="bg-stone-50/50 p-4 border-t border-b border-stone-100">
            <div className="ml-16 max-w-2xl rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
              <div className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-stone-400" /> Variant Inventory Detail Table
              </div>
              <table className="w-full text-left text-xs text-stone-600">
                <thead className="bg-stone-50 font-bold uppercase text-stone-500 border-b border-stone-200">
                  <tr>
                    <th className="px-4 py-2">SKU</th>
                    <th className="px-4 py-2">Color</th>
                    <th className="px-4 py-2">Size</th>
                    <th className="px-4 py-2 text-right">Price</th>
                    <th className="px-4 py-2 text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white">
                  {product.variants.map((v: any, vIdx: number) => (
                    <tr key={v.sku || vIdx} className="hover:bg-stone-50/40">
                      <td className="px-4 py-2 font-mono font-medium text-stone-900">{v.sku}</td>
                      <td className="px-4 py-2">{v.color}</td>
                      <td className="px-4 py-2 font-semibold text-stone-700">{v.size}</td>
                      <td className="px-4 py-2 text-right font-bold text-stone-900">
                        ₹{(v.price ?? product.price).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-2 text-right font-medium">
                        <span className={`px-1.5 py-0.5 rounded ${
                          v.stock === 0 
                            ? "bg-red-50 text-red-700" 
                            : v.stock <= 3 
                              ? "bg-yellow-50 text-yellow-700" 
                              : "bg-emerald-50 text-emerald-700"
                        }`}>
                          {v.stock} units
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
