import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getAllProducts } from "@/lib/products";
import { ShoppingBag } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categoryName = slug.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  return {
    title: `${categoryName} - Aura-e-Awadh`,
    description: `Shop our latest collection of ${categoryName}.`,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const categoryName = slug.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

  const products = await getAllProducts();
  const categoryProducts = products.filter(p => p.category.toLowerCase().replace(/ /g, '-') === slug); 

  if (!categoryProducts.length) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-stone-500">
        <ol className="flex items-center gap-2">
          <li>
            <Link href="/" className="hover:text-stone-900 transition">Home</Link>
          </li>
          <li>/</li>
          <li className="font-medium text-stone-900" aria-current="page">
            {categoryName}
          </li>
        </ol>
      </nav>

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-stone-950">{categoryName}</h1>
        <div className="text-sm text-stone-500">
          Showing {categoryProducts.length} results
        </div>
      </div>

      <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
        {categoryProducts.map((product) => (
          <div key={product.id} className="group relative flex flex-col">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-md bg-stone-100">
              <Image
                src={product.image}
                alt={product.name}
                width={500}
                height={667}
                className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 flex h-1/2 items-end justify-center bg-gradient-to-t from-black/50 to-transparent p-4 opacity-0 transition group-hover:opacity-100">
                <Link
                  href={`/product/${product.slug}`}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-900 shadow-sm hover:bg-stone-100"
                >
                  <ShoppingBag className="h-4 w-4" />
                  View Product
                </Link>
              </div>
            </div>
            <div className="mt-4 flex justify-between">
              <div>
                <h3 className="text-sm font-medium text-stone-900">
                  <Link href={`/product/${product.slug}`}>
                    <span aria-hidden="true" className="absolute inset-0" />
                    {product.name}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-stone-500">{product.category}</p>
              </div>
              <p className="text-sm font-semibold text-stone-900">{product.formattedPrice}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
