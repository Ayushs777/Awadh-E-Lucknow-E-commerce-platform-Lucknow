import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Headset,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { getAllProducts, type Product } from "@/lib/products";

export const dynamic = "force-dynamic";

const heroImage =
  "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=85&w=2200";

const promoItems = [
  {
    title: "Free Shipping",
    description: "Complimentary delivery across India",
    icon: Truck,
  },
  {
    title: "24/7 Support",
    description: "Styling and order help whenever you need it",
    icon: Headset,
  },
  {
    title: "Secured Payment",
    description: "Protected checkout with trusted payment flows",
    icon: ShieldCheck,
  },
];

function ProductCard({
  product,
  badge,
}: {
  product: Product;
  badge?: string;
}) {
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover object-center transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/35 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
        {badge ? (
          <span className="absolute left-3 top-3 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-800 shadow-sm">
            {badge}
          </span>
        ) : null}
        <span className="absolute bottom-4 left-4 right-4 translate-y-3 bg-white/95 px-4 py-3 text-center text-sm font-semibold text-stone-950 opacity-0 shadow-xl transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          View Details
        </span>
      </div>
      <div className="pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-700">
          {product.category}
        </p>
        <h3 className="mt-2 min-h-10 text-sm font-semibold leading-5 text-stone-950 transition group-hover:text-amber-800">
          {product.name}
        </h3>
        <div className="mt-3 flex items-center gap-2">
          <p className="text-sm font-bold text-stone-950">{product.formattedPrice}</p>
          {product.originalPrice ? (
            <p className="text-xs text-stone-400 line-through">{product.originalPrice}</p>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export default async function Home() {
  const products = await getAllProducts();
  const newArrivals = products.slice(0, 4);
  const popularThisWeek = products.slice(4, 8);

  return (
    <div className="bg-white">
      <section data-testid="home-hero" className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden bg-stone-950">
        <Image
          src={heroImage}
          alt="Aura-e-Awadh festive ethnicwear collection"
          fill
          sizes="100vw"
          className="object-cover object-center opacity-80"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white to-transparent" />

        <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-white">
            <div className="mb-5 inline-flex items-center gap-2 border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] backdrop-blur">
              <Sparkles className="h-4 w-4 text-amber-200" />
              Rooted in heritage
            </div>
            <h1 className="text-5xl font-semibold leading-[1.02] tracking-normal sm:text-6xl lg:text-7xl">
              Aura-e-Awadh
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-stone-100 sm:text-lg">
              Lucknow-inspired occasionwear, sarees, suit sets, and modern
              silhouettes woven for elegant everyday celebrations.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/category/saree"
                className="inline-flex items-center justify-center gap-2 bg-white px-7 py-4 text-sm font-bold text-stone-950 shadow-xl transition hover:-translate-y-0.5 hover:bg-amber-50"
              >
                Shop New Arrivals
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/category/suit-set"
                className="inline-flex items-center justify-center border border-white/50 px-7 py-4 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                Explore Suit Sets
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid border-y border-stone-200 bg-stone-50 md:grid-cols-3">
          {promoItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className={`flex items-center gap-4 px-5 py-7 ${
                  index === 1 ? "border-y border-stone-200 md:border-x md:border-y-0" : ""
                }`}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-white text-amber-800 shadow-sm">
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-stone-950">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-stone-600">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
              Freshly Curated
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-stone-950 sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden items-center gap-2 text-sm font-bold text-stone-700 transition hover:text-amber-800 sm:inline-flex"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} badge="New" />
          ))}
        </div>
      </section>

      <section className="bg-stone-950 py-14 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-200">
              Eid and Wedding Edit
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-normal sm:text-4xl">
              Heritage details for the modern wardrobe
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-stone-300">
              Explore refined silhouettes, festive textures, and occasion-ready
              pieces selected for graceful celebrations.
            </p>
          </div>
          <div className="relative min-h-72 overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=85&w=1400"
              alt="Premium festive clothing collection"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
              Customer Favorites
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal text-stone-950 sm:text-4xl">
              Popular This Week
            </h2>
          </div>
          <Link
            href="/shop"
            className="hidden items-center gap-2 text-sm font-bold text-stone-700 transition hover:text-amber-800 sm:inline-flex"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {popularThisWeek.map((product) => (
            <ProductCard key={product.id} product={product} badge="Trending" />
          ))}
        </div>
      </section>
    </div>
  );
}
