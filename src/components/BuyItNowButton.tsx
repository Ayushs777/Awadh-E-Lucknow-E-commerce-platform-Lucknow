"use client";

import { useRouter } from "next/navigation";
import type { Product } from "@/lib/products";
import { useCartStore } from "@/store/useCartStore";

interface BuyItNowButtonProps {
  product: Product;
  selectedSize?: string;
  selectedColor?: string;
  variantSku?: string;
  priceOverride?: number;
  disabled?: boolean;
}

export default function BuyItNowButton({
  product,
  selectedSize,
  selectedColor,
  variantSku,
  priceOverride,
  disabled
}: BuyItNowButtonProps) {
  const replaceWithItem = useCartStore((state) => state.replaceWithItem);
  const router = useRouter();

  function handleBuyItNow() {
    replaceWithItem(product, selectedSize, selectedColor, variantSku, priceOverride);
    router.push("/checkout");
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
    return "Buy It Now";
  };

  return (
    <button
      type="button"
      onClick={handleBuyItNow}
      disabled={isOutOfStock}
      className={`flex w-full items-center justify-center border-2 border-stone-950 py-4 text-lg font-bold transition ${
        isOutOfStock 
          ? "cursor-not-allowed bg-stone-100 text-stone-400 border-stone-200" 
          : "cursor-pointer bg-white text-stone-950 hover:-translate-y-0.5 hover:bg-stone-50 active:translate-y-0"
      }`}
    >
      {getButtonText()}
    </button>
  );
}
