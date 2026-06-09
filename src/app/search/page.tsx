import { searchProducts } from "@/app/admin/actions";
import Image from "next/image";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q || "";
  return {
    title: q ? `Search results for "${q}" | Aura-e-Awadh` : "Search | Aura-e-Awadh",
    description: `Find ethnic clothing, sarees, suit sets and more at Aura-e-Awadh.`,
  };
}

export const dynamic = "force-dynamic";

// Added force-dynamic above if not present - search always server-rendered

function ProductCard({ product }: { product: any }) {
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-stone-100 rounded-xl">
        {product.image && (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-center transition duration-700 group-hover:scale-105"
          />
        )}
        {product.discount > 0 && (
          <span className="absolute left-3 top-3 bg-green-600 text-white px-2.5 py-1 text-[11px] font-bold rounded-full shadow-sm">
            {product.discount}% OFF
          </span>
        )}
      </div>
      <div className="pt-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">{product.category}</p>
        <h3 className="mt-1.5 text-sm font-semibold leading-5 text-stone-950 group-hover:text-amber-800 transition-colors line-clamp-2">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <p className="text-sm font-bold text-stone-950">{product.formattedPrice}</p>
          {product.originalPrice && (
            <p className="text-xs text-stone-400 line-through">{product.originalPrice}</p>
          )}
        </div>
      </div>
    </Link>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q || "";
  const results = q ? await searchProducts(q, 40) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Search className="h-6 w-6 text-stone-400" />
          <h1 className="text-2xl font-bold tracking-tight text-stone-950">
            {q ? (
              <>
                Results for <span className="text-amber-800">&ldquo;{q}&rdquo;</span>
              </>
            ) : (
              "Search Products"
            )}
          </h1>
        </div>
        {q && (
          <p className="text-sm text-stone-500">
            {results.length} product{results.length !== 1 ? "s" : ""} found
          </p>
        )}
      </div>

      {/* Results Grid */}
      {results.length > 0 ? (
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((product: any) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : q ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 py-24 text-center">
          <Search className="h-12 w-12 text-stone-300 mb-4" />
          <h2 className="text-xl font-semibold text-stone-900">No results for &ldquo;{q}&rdquo;</h2>
          <p className="mt-2 text-sm text-stone-500 max-w-sm">
            Try different keywords, or browse our full collection.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-950 px-5 py-3 text-sm font-bold text-white hover:bg-amber-900 transition-colors"
          >
            Browse All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "Sarees", href: "/category/saree", description: "Silk, cotton, georgette and more" },
            { name: "Indo Western", href: "/category/indo-western", description: "Fusion elegance for every occasion" },
            { name: "Suit Sets", href: "/category/suit-set", description: "Kurta, dupatta & bottoms" },
            { name: "Co-ord Sets", href: "/category/co-ord-set", description: "Matching top & bottom sets" },
          ].map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="group rounded-2xl border border-stone-200 bg-stone-50 p-6 hover:border-amber-800/30 hover:bg-amber-50/50 transition-all"
            >
              <h3 className="font-bold text-stone-900 group-hover:text-amber-800 transition-colors">{cat.name}</h3>
              <p className="mt-1 text-sm text-stone-500">{cat.description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                Browse <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
