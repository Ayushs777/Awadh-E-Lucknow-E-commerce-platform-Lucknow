"use client";

import React from "react";
import { ArrowUpDown } from "lucide-react";
import ListTableRow from "./ListTableRow";
import ListEmptyState from "./ListEmptyState";

interface ListTableProps {
  products: any[];
  loading: boolean;
  selectedIds: string[];
  onSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectOne: (id: string, checked: boolean) => void;
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSort: (field: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ListTable({
  products,
  loading,
  selectedIds,
  onSelectAll,
  onSelectOne,
  sortBy,
  sortOrder,
  onSort,
  onDuplicate,
  onDelete,
}: ListTableProps) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="overflow-x-auto max-h-[60vh] scrollbar-thin">
        <table className="w-full text-left text-sm text-stone-600">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200 sticky top-0 z-20">
            <tr>
              <th className="px-6 py-4 w-4">
                <input
                  type="checkbox"
                  checked={products.length > 0 && selectedIds.length === products.length}
                  onChange={onSelectAll}
                  className="rounded border-stone-300 text-amber-800 focus:ring-amber-800 h-4 w-4 cursor-pointer"
                />
              </th>
              <th className="px-6 py-4 font-semibold w-10">Details</th>
              <th className="px-6 py-4 font-semibold">
                <button
                  type="button"
                  onClick={() => onSort("name")}
                  className="flex items-center gap-1 hover:text-stone-900 cursor-pointer border-none bg-transparent font-semibold uppercase text-xs text-stone-500"
                >
                  Product <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-6 py-4 font-semibold">Category</th>
              <th className="px-6 py-4 font-semibold">Brand</th>
              <th className="px-6 py-4 font-semibold text-right">
                <button
                  type="button"
                  onClick={() => onSort("price")}
                  className="flex items-center gap-1 ml-auto hover:text-stone-900 cursor-pointer border-none bg-transparent font-semibold uppercase text-xs text-stone-500"
                >
                  Price Range <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-6 py-4 font-semibold text-center">
                <button
                  type="button"
                  onClick={() => onSort("stock")}
                  className="flex items-center gap-1 mx-auto hover:text-stone-900 cursor-pointer border-none bg-transparent font-semibold uppercase text-xs text-stone-500"
                >
                  Total Stock <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200 bg-white">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-6 py-12 text-center text-stone-500 font-medium">
                  Loading products from catalog database...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-6 py-12 text-center">
                  <ListEmptyState />
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <ListTableRow
                  key={product._id}
                  product={product}
                  isSelected={selectedIds.includes(product._id)}
                  onSelect={onSelectOne}
                  onDuplicate={onDuplicate}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
