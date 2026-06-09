"use client";

import React from "react";

interface ListPaginationProps {
  page: number;
  totalPages: number;
  totalProducts: number;
  limit: number;
  setLimit: (limit: number) => void;
  setPage: (updater: (p: number) => number) => void;
  loading: boolean;
}

export default function ListPagination({
  page,
  totalPages,
  totalProducts,
  limit,
  setLimit,
  setPage,
  loading,
}: ListPaginationProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-stone-200 px-6 py-4 bg-stone-50 text-stone-500 text-xs font-semibold">
      <div className="flex items-center gap-4">
        <span>
          Showing Page <span className="text-stone-900 font-bold">{page}</span> of{" "}
          <span className="text-stone-900 font-bold">{totalPages}</span> | Total{" "}
          <span className="text-stone-900 font-bold">{totalProducts}</span> items
        </span>

        {/* Limit selection */}
        <div className="flex items-center gap-1.5">
          <span>Rows per page:</span>
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(() => 1);
            }}
            className="rounded border border-stone-200 bg-white p-1 text-[11px] font-bold text-stone-800 outline-none"
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </div>
      </div>

      {/* Page Nav Buttons */}
      <div className="flex gap-1">
        <button
          type="button"
          disabled={page === 1 || loading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="rounded border border-stone-200 bg-white px-3 py-1.5 hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page === totalPages || loading}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="rounded border border-stone-200 bg-white px-3 py-1.5 hover:bg-stone-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
        >
          Next
        </button>
      </div>
    </div>
  );
}
