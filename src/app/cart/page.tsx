"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/useCartStore";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, getTotalPrice } =
    useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));

    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-40 animate-pulse bg-stone-100" />
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const shipping = subtotal > 0 ? 0 : 0;
  const total = subtotal + shipping;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
            Aura-e-Awadh
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal text-stone-950 sm:text-4xl">
            Shopping Cart
          </h1>
        </div>
        {items.length > 0 ? (
          <button
            type="button"
            onClick={clearCart}
            className="text-left text-sm font-semibold text-stone-500 transition hover:text-red-600 sm:text-right"
          >
            Clear cart
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-stone-300 bg-stone-50 px-6 py-20 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-amber-800 shadow-sm">
            <ShoppingBag className="h-7 w-7" />
          </span>
          <h2 className="mt-6 text-xl font-semibold text-stone-950">
            Your cart is empty
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-stone-600">
            Add a favorite piece from the new collection and it will appear here.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex items-center justify-center gap-2 bg-stone-950 px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-900"
          >
            Continue Shopping
            <ArrowLeft className="h-4 w-4 rotate-180" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            {items.map((item) => {
              const itemKey = `${item.id}-${item.selectedSize || "default"}-${item.selectedColor || "default"}`;
              return (
                <div
                  key={itemKey}
                  className="grid gap-4 border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-[112px_1fr] sm:p-5"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative aspect-[3/4] w-28 overflow-hidden bg-stone-100 sm:w-full"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="112px"
                      className="object-cover object-center"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-col justify-between gap-5">
                    <div className="flex gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
                          {item.category}
                        </p>
                        <Link
                          href={`/product/${item.slug}`}
                          className="mt-2 block text-lg font-semibold text-stone-950 transition hover:text-amber-800"
                        >
                          {item.name}
                        </Link>
                        {(item.selectedSize || item.selectedColor) && (
                          <div className="mt-1.5 flex flex-wrap gap-2 text-xs">
                            {item.selectedSize && (
                              <span className="bg-stone-100 px-2 py-0.5 rounded text-stone-600 border border-stone-200">
                                Size: <strong className="text-stone-900 font-semibold">{item.selectedSize}</strong>
                              </span>
                            )}
                            {item.selectedColor && (
                              <span className="bg-stone-100 px-2 py-0.5 rounded text-stone-600 border border-stone-200 flex items-center gap-1.5">
                                Color: <strong className="text-stone-900 font-semibold">{item.selectedColor}</strong>
                              </span>
                            )}
                          </div>
                        )}
                        <p className="mt-2 text-sm font-medium text-stone-600">
                          {formatCurrency(item.price)} each
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id, item.selectedSize, item.selectedColor)}
                        aria-label={`Remove ${item.name}`}
                        className="h-10 w-10 shrink-0 text-stone-400 transition hover:bg-stone-100 hover:text-red-600"
                      >
                        <Trash2 className="mx-auto h-5 w-5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex h-11 items-center border border-stone-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1, item.selectedSize, item.selectedColor)}
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="flex h-full w-11 items-center justify-center text-stone-600 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-12 text-center text-sm font-bold text-stone-950">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity + 1,
                              item.selectedSize,
                              item.selectedColor,
                              item.stock
                            )
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label={`Increase ${item.name} quantity`}
                          className="flex h-full w-11 items-center justify-center text-stone-600 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-lg font-bold text-stone-950">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 transition hover:text-amber-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Continue Shopping
            </Link>
          </div>

          <aside className="h-fit border border-stone-200 bg-stone-50 p-6 lg:sticky lg:top-28">
            <h2 className="text-xl font-semibold text-stone-950">Order Summary</h2>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-semibold text-stone-950">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span className="font-semibold text-emerald-700">Free</span>
              </div>
              <div className="border-t border-stone-200 pt-4">
                <div className="flex items-end justify-between">
                  <span className="font-bold text-stone-950">Total</span>
                  <span className="text-2xl font-bold text-stone-950">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
            </div>

            <Link
              href="/checkout"
              className="mt-7 flex w-full items-center justify-center bg-stone-950 px-6 py-4 text-base font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-900"
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
