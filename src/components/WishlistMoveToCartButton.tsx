"use client";

import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";
import { useCartStore } from "@/store/useCartStore";
import toast from "react-hot-toast";

interface WishlistMoveToCartButtonProps {
  product: Product;
}

export default function WishlistMoveToCartButton({ product }: WishlistMoveToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);

  function handleMoveToCart() {
    const variant =
      product.variants?.find((v) => v.stock > 0) || product.variants?.[0];

    if (product.variants && product.variants.length > 0) {
      if (!variant || variant.stock <= 0) {
        toast.error("This product is currently out of stock.");
        return;
      }
      addItem(
        product,
        variant.size,
        variant.color,
        variant.sku,
        variant.price ?? product.price
      );
    } else if (product.stock <= 0) {
      toast.error("This product is currently out of stock.");
      return;
    } else {
      addItem(product);
    }

    toast.success("Added to cart!");
  }

  return (
    <button
      type="button"
      onClick={handleMoveToCart}
      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-950 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-amber-900"
    >
      <ShoppingBag className="h-4 w-4" />
      Move to Cart
    </button>
  );
}
