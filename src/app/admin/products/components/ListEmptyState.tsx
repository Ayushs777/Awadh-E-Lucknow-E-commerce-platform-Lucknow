"use client";

import React from "react";
import Link from "next/link";
import { PackageOpen } from "lucide-react";

export default function ListEmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <PackageOpen className="h-12 w-12 text-stone-300 animate-bounce" />
      <h3 className="font-semibold text-stone-900 text-sm">No products found</h3>
      <p className="text-xs text-stone-500 max-w-xs mx-auto">
        Create a product or adjust search filters to preview matching listings.
      </p>
      <Link
        href="/admin/products/new"
        className="mt-2 inline-flex items-center justify-center rounded-lg bg-stone-950 px-4 py-2 text-xs font-bold text-white hover:bg-stone-850 shadow-sm"
      >
        Add Product
      </Link>
    </div>
  );
}
