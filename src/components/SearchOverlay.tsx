"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { searchProducts } from "@/app/admin/actions";
import { useRouter } from "next/navigation";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

interface SearchOverlayProps {
  onClose: () => void;
}

export default function SearchOverlay({ onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);
  const router = useRouter();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      return;
    }

    searchProducts(debouncedQuery, 8)
      .then((data) => setResults(data))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      onClose();
    }
  };

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm" onClick={onClose} />

      {/* Dialog */}
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Search Input */}
        <form onSubmit={handleSearch} className="flex items-center border-b border-stone-200 px-4">
          <Search className="h-5 w-5 shrink-0 text-stone-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              if (val.length < 2) {
                setResults([]);
                setLoading(false);
              } else {
                setLoading(true);
              }
            }}
            placeholder="Search products, categories, SKUs..."
            className="flex-1 h-14 px-4 text-base text-stone-900 outline-none placeholder:text-stone-400 bg-transparent"
          />
          {loading && <Loader2 className="h-4 w-4 text-stone-400 animate-spin shrink-0" />}
          {query && !loading && (
            <button type="button" onClick={() => { setQuery(""); setResults([]); setLoading(false); }} className="text-stone-400 hover:text-stone-600 cursor-pointer">
              <X className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-3 text-xs font-semibold text-stone-500 hover:text-stone-700 cursor-pointer border-l border-stone-200 pl-3"
          >
            ESC
          </button>
        </form>

        {/* Results */}
        {results.length > 0 && (
          <div className="max-h-96 overflow-y-auto">
            <div className="px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-stone-400 border-b border-stone-100">
              Products
            </div>
            {results.map((p) => (
              <Link
                key={p._id}
                href={`/product/${p.slug}`}
                onClick={onClose}
                className="flex items-center gap-4 px-4 py-3 hover:bg-stone-50 transition-colors group"
              >
                <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-stone-100 border border-stone-200">
                  {p.image && (
                    <Image src={p.image} alt={p.name} fill className="object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-stone-900 truncate group-hover:text-amber-900 transition-colors">
                    {p.name}
                  </p>
                  <p className="text-xs text-stone-500 truncate">{p.category} · {p.brand}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-stone-900">{p.formattedPrice}</p>
                  {p.discount > 0 && (
                    <p className="text-xs text-green-600 font-semibold">{p.discount}% off</p>
                  )}
                </div>
              </Link>
            ))}

            {query.length >= 2 && (
              <Link
                href={`/search?q=${encodeURIComponent(query)}`}
                onClick={onClose}
                className="flex items-center justify-center gap-2 py-3 text-sm font-semibold text-amber-800 hover:bg-amber-50 border-t border-stone-100 transition-colors"
              >
                See all results for &ldquo;{query}&rdquo;
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}

        {/* Empty State */}
        {query.length >= 2 && !loading && results.length === 0 && (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-stone-500">No products found for <strong>&ldquo;{query}&rdquo;</strong></p>
            <p className="text-xs text-stone-400 mt-1">Try a different keyword or browse our collections.</p>
            <Link
              href="/shop"
              onClick={onClose}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800 hover:text-amber-950"
            >
              Browse All Products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Quick Links (when empty) */}
        {query.length < 2 && (
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-stone-400 mb-3">Popular Categories</p>
            <div className="flex flex-wrap gap-2">
              {["Saree", "Indo Western", "Suit Set", "Co-ord Set"].map((c) => (
                <Link
                  key={c}
                  href={`/category/${c.toLowerCase().replace(/ /g, "-")}`}
                  onClick={onClose}
                  className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:border-amber-800 hover:bg-amber-50 hover:text-amber-800 transition-colors"
                >
                  {c}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
