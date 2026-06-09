import { getWishlist } from "./actions";
import { getAllProducts } from "@/lib/products";
import Image from "next/image";
import Link from "next/link";
import { HeartCrack } from "lucide-react";
import WishlistButton from "@/components/WishlistButton";
import WishlistMoveToCartButton from "@/components/WishlistMoveToCartButton";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const metadata = {
  title: "My Wishlist | Aura-e-Awadh",
};

export default async function WishlistPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const { success, items } = await getWishlist();
  const allProducts = await getAllProducts();
  const wishlistedProducts = allProducts.filter((product) => items.includes(product.slug));

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
          My Wishlist
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Products you have saved for later.
        </p>
      </div>

      {!success || wishlistedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 py-24 text-center">
          <HeartCrack className="h-12 w-12 text-stone-400 mb-4" />
          <h3 className="text-lg font-semibold text-stone-950">Your wishlist is empty</h3>
          <p className="mt-1 text-sm text-stone-500">
            Save items you love by clicking the heart icon on any product page.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center bg-stone-950 px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-amber-900"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistedProducts.map((product) => (
            <div
              key={product.slug}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
            >
              <Link href={`/product/${product.slug}`} className="relative aspect-[3/4] overflow-hidden bg-stone-100">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-col p-4 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
                  {product.category}
                </p>
                <h3 className="text-base font-semibold text-stone-950 line-clamp-1 mb-2">
                  <Link href={`/product/${product.slug}`}>{product.name}</Link>
                </h3>
                <div className="mt-auto flex items-center justify-between">
                  <p className="text-lg font-bold text-stone-950">{product.formattedPrice}</p>
                  <div className="w-12 h-12 relative -mb-2 -mr-2">
                    <WishlistButton slug={product.slug} initialIsWished={true} />
                  </div>
                </div>
                <WishlistMoveToCartButton product={product} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
