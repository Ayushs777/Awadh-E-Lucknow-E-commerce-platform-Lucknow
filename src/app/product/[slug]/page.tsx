import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProductBySlug, getAllProducts } from "@/lib/products";
import ReviewsList from "@/components/ReviewsList";
import ReviewForm from "@/components/ReviewForm";
import { getWishlist } from "@/app/profile/wishlist/actions";
import { currentUser } from "@clerk/nextjs/server";
import ProductDetailsClient from "./ProductDetailsClient";
import { getRelatedProducts } from "@/app/admin/actions";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found | Aura-e-Awadh",
    };
  }

  return {
    title: `${product.name} | Aura-e-Awadh`,
    description: product.description.replace(/<[^>]*>/g, ""), // strip html tags for metadata description
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const user = await currentUser();
  const { items } = await getWishlist();
  const isWished = items.includes(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(slug, product.category, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <ProductDetailsClient
        product={product}
        slug={slug}
        initialIsWished={isWished}
      />

      <div className="mt-16 sm:mt-24 max-w-4xl border-t border-stone-200 pt-10 sm:pt-16">
        <h2 className="text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl mb-8">
          Customer Reviews
        </h2>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <ReviewsList slug={slug} />
          </div>
          <div className="lg:col-span-5">
            <ReviewForm slug={slug} isSignedIn={!!user} />
          </div>
        </div>
      </div>

      {relatedProducts && relatedProducts.length > 0 && (
        <div className="mt-20 border-t border-stone-200 pt-16">
          <h2 className="text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl mb-10">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 xl:gap-x-8">
            {relatedProducts.map((relProd: any) => (
              <Link key={relProd._id} href={`/product/${relProd.slug}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden bg-stone-100 rounded-lg">
                  <Image
                    src={relProd.image}
                    alt={relProd.name}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover object-center transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/35 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                  <span className="absolute bottom-4 left-4 right-4 translate-y-3 bg-white/95 px-4 py-3 text-center text-xs font-semibold text-stone-950 opacity-0 shadow-md rounded transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    View Details
                  </span>
                </div>
                <div className="pt-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                    {relProd.category}
                  </p>
                  <h3 className="mt-1 text-sm font-medium text-stone-900 group-hover:text-amber-800 line-clamp-1">
                    {relProd.name}
                  </h3>
                  <div className="mt-2 flex items-center gap-2">
                    <p className="text-sm font-bold text-stone-950">{relProd.formattedPrice}</p>
                    {relProd.originalPrice && relProd.originalPrice !== relProd.formattedPrice && (
                      <p className="text-xs text-stone-400 line-through">{relProd.originalPrice}</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
