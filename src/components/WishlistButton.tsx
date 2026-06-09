"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { toggleWishlist } from "@/app/profile/wishlist/actions";
import toast from "react-hot-toast";

interface WishlistButtonProps {
  slug: string;
  initialIsWished: boolean;
}

export default function WishlistButton({ slug, initialIsWished }: WishlistButtonProps) {
  const router = useRouter();
  const [isWished, setIsWished] = useState(initialIsWished);
  const [isLoading, setIsLoading] = useState(false);

  async function handleToggle() {
    setIsLoading(true);
    // Optimistic update
    setIsWished(!isWished);
    
    const res = await toggleWishlist(slug);
    
    if (res.success) {
      if (res.isWished) {
        toast.success("Added to Wishlist!");
      } else {
        toast.success("Removed from Wishlist.");
      }
      setIsWished(res.isWished!);
    } else {
      // Revert optimistic update
      setIsWished(isWished);
      if (res.error?.includes("logged in")) {
        router.push("/sign-in");
      }
      toast.error(res.error || "Failed to update wishlist.");
    }
    
    setIsLoading(false);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      className={`flex cursor-pointer items-center justify-center border-2 py-4 text-lg font-bold transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 ${
        isWished
          ? "border-rose-600 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50 hover:text-stone-900"
      }`}
      aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart className={`h-6 w-6 ${isWished ? "fill-rose-600 text-rose-600" : ""}`} />
    </button>
  );
}
