import { getAllProducts } from "@/lib/products";
import ShopCatalog from "./ShopCatalog";
import { getCategories } from "@/app/admin/actions";

export const metadata = {
  title: "Shop All Collections | Aura-e-Awadh",
  description: "Browse our premium Lucknow-inspired ethnicwear, sarees, suit sets, and co-ord sets.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getAllProducts(),
    getCategories().catch(() => []) // fallback to empty array if error
  ]);
  
  return <ShopCatalog initialProducts={products} categoriesData={categories} />;
}
