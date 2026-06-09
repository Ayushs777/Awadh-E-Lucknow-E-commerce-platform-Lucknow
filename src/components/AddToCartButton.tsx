"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";
import { useCartStore } from "@/store/useCartStore";

interface AddToCartButtonProps {
  product: Product;
  selectedSize?: string;
  selectedColor?: string;
  variantSku?: string;
  priceOverride?: number;
  disabled?: boolean;
}

export default function AddToCartButton({
  product,
  selectedSize,
  selectedColor,
  variantSku,
  priceOverride,
  disabled
}: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  function handleAddToCart() {
    addItem(product, selectedSize, selectedColor, variantSku, priceOverride);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  // Calculate out of stock based on active variant or fallback to general stock
  const isOutOfStock = (() => {
    if (disabled) return true;
    if (product.variants && product.variants.length > 0) {
      if (!selectedSize || !selectedColor) return true; // Require selection
      const variant = product.variants.find(
        (v) => v.size === selectedSize && v.color === selectedColor
      );
      return !variant || variant.stock <= 0;
    }
    return product.stock <= 0;
  })();

  const getButtonText = () => {
    if (isOutOfStock) return "Out of Stock";
    if (product.variants && product.variants.length > 0 && (!selectedSize || !selectedColor)) {
      return "Select Size & Color";
    }
    if (added) return "Added to Cart";
    return "Add to Cart";
  };

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={isOutOfStock}
      className={`flex w-full items-center justify-center gap-2 py-4 text-lg font-bold text-white shadow-lg transition ${
        isOutOfStock 
          ? "cursor-not-allowed bg-stone-400" 
          : "cursor-pointer bg-stone-950 hover:-translate-y-0.5 hover:bg-amber-900 hover:shadow-xl active:translate-y-0"
      }`}
    >
      {added && !isOutOfStock ? (
        <><Check className="h-5 w-5" /> Added to Cart</>
      ) : (
        <><ShoppingBag className="h-5 w-5" /> {getButtonText()}</>
      )}
    </button>
  );
}
