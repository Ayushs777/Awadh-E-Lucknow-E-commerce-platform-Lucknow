"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
  RefreshCw,
  X,
  ChevronDown
} from "lucide-react";
import { type Product } from "@/lib/products";

const staticCategories = ["All", "Saree", "Indo Western", "Suit Set", "Co-ord Set"];
const genders = ["Men", "Women", "Kids"];

interface ShopCatalogProps {
  initialProducts: Product[];
  categoriesData?: any[];
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function ShopCatalog({ initialProducts, categoriesData = [] }: ShopCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("newest");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // 1. Dynamic extraction of all available sizes & colors from products
  const availableSizes = Array.from(
    new Set(
      initialProducts.flatMap((p) => p.variants?.map((v) => v.size).filter(Boolean) || [])
    )
  ).sort();

  const availableColors = Array.from(
    new Set(
      initialProducts.flatMap((p) => p.variants?.map((v) => v.color).filter(Boolean) || [])
    )
  ).sort();

  // 2. Resolve hierarchical category descendants
  const getCategoryAndDescendantNames = (selectedName: string): string[] => {
    if (selectedName === "All") return [];
    
    const names = [selectedName];
    // Find the category document matching the selected name
    const selectedDoc = categoriesData.find(c => c.name.toLowerCase() === selectedName.toLowerCase());
    if (!selectedDoc) return names;
    
    // Find all children recursively
    const queue = [selectedDoc._id];
    const visited = new Set<string>();
    
    while (queue.length > 0) {
      const currentId = queue.shift();
      if (!currentId || visited.has(currentId)) continue;
      visited.add(currentId);
      
      const children = categoriesData.filter(c => {
        const parentId = c.parent && typeof c.parent === 'object' ? c.parent._id : c.parent;
        return parentId === currentId;
      });
      
      children.forEach(child => {
        if (!names.includes(child.name)) {
          names.push(child.name);
        }
        queue.push(child._id);
      });
    }
    
    return names;
  };

  // Reset helper
  const handleReset = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedGenders([]);
    setMinPrice("");
    setMaxPrice("");
    setSelectedSizes([]);
    setSelectedColors([]);
    setSortBy("newest");
  };

  // Toggle lists helpers
  const toggleGender = (gender: string) => {
    setSelectedGenders((prev) =>
      prev.includes(gender) ? prev.filter((g) => g !== gender) : [...prev, gender]
    );
  };

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  // 3. Filtering logic
  const filteredProducts = initialProducts.filter((product) => {
    // Category check (hierarchy-aware)
    const categoryAndDescendants = getCategoryAndDescendantNames(selectedCategory);
    const matchesCategory =
      selectedCategory === "All" ||
      categoryAndDescendants.some(name => name.toLowerCase() === product.category.toLowerCase()) ||
      (product.subcategory && categoryAndDescendants.some(name => name.toLowerCase() === product.subcategory!.toLowerCase())) ||
      (product.productType && categoryAndDescendants.some(name => name.toLowerCase() === product.productType!.toLowerCase()));

    // Search query check
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.brand && product.brand.toLowerCase().includes(searchQuery.toLowerCase()));

    // Gender check
    const matchesGender =
      selectedGenders.length === 0 ||
      (product.gender && selectedGenders.includes(product.gender));

    // Price check
    const matchesMinPrice = minPrice === "" || product.price >= Number(minPrice);
    const matchesMaxPrice = maxPrice === "" || product.price <= Number(maxPrice);

    // Sizes check
    const matchesSizes =
      selectedSizes.length === 0 ||
      (product.variants &&
        product.variants.some(
          (v: any) => selectedSizes.includes(v.size) && v.stock > 0
        ));

    // Colors check
    const matchesColors =
      selectedColors.length === 0 ||
      (product.variants &&
        product.variants.some(
          (v: any) => selectedColors.includes(v.color) && v.stock > 0
        ));

    return (
      matchesCategory &&
      matchesSearch &&
      matchesGender &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesSizes &&
      matchesColors
    );
  });

  // Sorting logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-asc") {
      return a.price - b.price;
    }
    if (sortBy === "price-desc") {
      return b.price - a.price;
    }
    return 0; // "newest" defaults to DB ordering
  });

  const activeFiltersCount =
    (selectedCategory !== "All" ? 1 : 0) +
    (searchQuery !== "" ? 1 : 0) +
    selectedGenders.length +
    (minPrice !== "" || maxPrice !== "" ? 1 : 0) +
    selectedSizes.length +
    selectedColors.length;

  // Render hierarchical categories inside sidebar
  const renderCategoriesOptions = () => {
    if (categoriesData.length > 0) {
      const buildFlatTree = (list: any[], parentId: string | null = null, level = 0): any[] => {
        const result: any[] = [];
        const filtered = list.filter(c => {
          const pId = c.parent && typeof c.parent === 'object' ? c.parent._id : c.parent;
          return parentId === null ? !pId : pId === parentId;
        });
        
        filtered.forEach(cat => {
          result.push({ ...cat, level });
          const children = buildFlatTree(list, cat._id, level + 1);
          result.push(...children);
        });
        
        return result;
      };
      
      const flatTree = buildFlatTree(categoriesData);

      return (
        <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`block w-full text-left py-1 text-sm transition font-medium ${
              selectedCategory === "All"
                ? "text-amber-800 font-bold"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            All Collections
          </button>
          {flatTree.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setSelectedCategory(cat.name)}
              style={{ paddingLeft: `${cat.level * 0.75}rem` }}
              className={`block w-full text-left py-1 text-xs transition ${
                selectedCategory === cat.name
                  ? "text-amber-800 font-bold"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {cat.level > 0 ? `• ${cat.name}` : cat.name}
            </button>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-1.5">
        <button
          onClick={() => setSelectedCategory("All")}
          className={`block w-full text-left py-1 text-sm transition ${
            selectedCategory === "All"
              ? "text-amber-800 font-bold"
              : "text-stone-600 hover:text-stone-900"
          }`}
        >
          All Collections
        </button>
        {staticCategories.slice(1).map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`block w-full text-left py-1 text-sm transition ${
              selectedCategory === category
                ? "text-amber-800 font-bold"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            {category}
          </button>
        ))}
      </div>
    );
  };

  const FiltersContent = () => (
    <div className="space-y-6">
      {/* Category Selection */}
      <div className="border-b border-stone-200 pb-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
          Category
        </h3>
        {renderCategoriesOptions()}
      </div>

      {/* Gender Selection */}
      <div className="border-b border-stone-200 pb-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
          Gender
        </h3>
        <div className="space-y-2">
          {genders.map((gender) => {
            const isChecked = selectedGenders.includes(gender);
            return (
              <label key={gender} className="flex items-center gap-2.5 text-sm text-stone-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleGender(gender)}
                  className="rounded border-stone-300 text-amber-800 focus:ring-amber-800 h-4 w-4"
                />
                <span className={isChecked ? "font-semibold text-stone-900" : ""}>{gender}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range Selection */}
      <div className="border-b border-stone-200 pb-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
          Price Range
        </h3>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-2 text-xs text-stone-400">₹</span>
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full text-xs border border-stone-300 rounded px-2 pl-5 py-2 outline-none focus:border-stone-500 text-stone-900"
            />
          </div>
          <div className="relative flex-1">
            <span className="absolute left-2.5 top-2 text-xs text-stone-400">₹</span>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full text-xs border border-stone-300 rounded px-2 pl-5 py-2 outline-none focus:border-stone-500 text-stone-900"
            />
          </div>
        </div>
      </div>

      {/* Sizes Selection */}
      {availableSizes.length > 0 && (
        <div className="border-b border-stone-200 pb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
            Sizes
          </h3>
          <div className="grid grid-cols-4 gap-1.5">
            {availableSizes.map((size) => {
              const isSelected = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  className={`py-2 text-xs font-bold border rounded transition cursor-pointer ${
                    isSelected
                      ? "border-stone-900 bg-stone-950 text-white"
                      : "border-stone-200 text-stone-600 hover:border-stone-400"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Colors Selection */}
      {availableColors.length > 0 && (
        <div className="pb-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
            Colors
          </h3>
          <div className="space-y-2">
            {availableColors.map((color) => {
              const isChecked = selectedColors.includes(color);
              return (
                <label key={color} className="flex items-center gap-2.5 text-sm text-stone-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleColor(color)}
                    className="rounded border-stone-300 text-amber-800 focus:ring-amber-800 h-4 w-4"
                  />
                  <span className={isChecked ? "font-semibold text-stone-900" : ""}>{color}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-white">
      {/* Page Header */}
      <section className="bg-stone-950 py-16 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-stone-900/60 mix-blend-multiply" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-200">
            Aura-e-Awadh
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            Our Collections
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-stone-300 text-sm sm:text-base">
            Explore heritage Lucknow embroidery, graceful sarees, suit sets, and occasionwear woven with timeless elegance.
          </p>
        </div>
      </section>

      {/* Catalog Controls Header */}
      <section className="border-b border-stone-200 py-4 sticky top-20 z-10 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 border border-stone-300 rounded text-stone-700 text-xs font-bold uppercase tracking-wider hover:bg-stone-50 cursor-pointer animate-fade-in"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
          </button>

          {/* Quick desktop filters summary */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-stone-505 font-semibold">
            <SlidersHorizontal className="h-4 w-4 text-stone-600 mr-1" />
            <span>Active Filters: {activeFiltersCount}</span>
            {activeFiltersCount > 0 && (
              <button
                onClick={handleReset}
                className="ml-3 text-amber-800 hover:text-amber-950 flex items-center gap-1 transition-all cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" /> Clear All
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto w-full sm:w-auto sm:max-w-xs">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search catalog..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 w-full rounded border border-stone-200 bg-stone-50 pl-9 pr-4 text-sm outline-none transition focus:border-stone-400 focus:bg-white text-stone-900"
              />
            </div>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-9 rounded border border-stone-200 bg-stone-50 px-3 text-xs font-semibold text-stone-700 outline-none cursor-pointer focus:border-stone-400 focus:bg-white"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Grid View */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block sticky top-36 h-[calc(100vh-200px)] overflow-y-auto pr-4 scrollbar-thin">
            {FiltersContent()}
          </aside>

          {/* Catalog products */}
          <div>
            <div className="mb-6 text-sm text-stone-500 flex justify-between items-center">
              <span>Showing {sortedProducts.length} results</span>
            </div>

            {sortedProducts.length === 0 ? (
              <div className="border border-dashed border-stone-300 rounded bg-stone-50 py-24 text-center">
                <Search className="mx-auto h-12 w-12 text-stone-400 mb-4" />
                <h3 className="text-lg font-semibold text-stone-900">No products found</h3>
                <p className="mt-1 text-sm text-stone-500">
                  Try adjusting your filters, searching for keywords or resetting search filters.
                </p>
                <button
                  onClick={handleReset}
                  className="mt-6 rounded bg-stone-950 px-6 py-2.5 text-xs font-bold text-white tracking-wider uppercase transition hover:bg-amber-900 cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
                {sortedProducts.map((product) => (
                  <div key={product.id} data-testid="product-card" className="group relative flex flex-col border border-stone-100 p-2 shadow-sm transition hover:shadow-md bg-white">
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={500}
                        height={667}
                        className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                      />
                      {product.originalPrice && (
                        <span className="absolute left-3 top-3 bg-red-600 text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded">
                          Sale
                        </span>
                      )}
                      <div className="absolute inset-x-0 bottom-0 flex h-1/2 items-end justify-center bg-gradient-to-t from-black/50 to-transparent p-4 opacity-0 transition duration-300 group-hover:opacity-100">
                        <Link
                          href={`/product/${product.slug}`}
                          className="flex w-full items-center justify-center gap-2 rounded-md bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-stone-900 shadow-md hover:bg-stone-100"
                        >
                          <ShoppingBag className="h-4 w-4" />
                          View Details
                        </Link>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-between gap-4 flex-1">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-stone-900 leading-snug truncate">
                          <Link href={`/product/${product.slug}`}>
                            <span aria-hidden="true" className="absolute inset-0" />
                            {product.name}
                          </Link>
                        </h3>
                        <p className="mt-1 text-xs text-amber-700 font-bold uppercase tracking-wider">
                          {product.category}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-stone-950">{product.formattedPrice}</p>
                        {product.originalPrice && (
                          <p className="text-xs text-stone-400 line-through mt-0.5">{product.originalPrice}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Drawer Slide-over Panel */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-0 mr-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-6 shadow-xl z-10 transition-transform duration-300">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200 mb-6">
              <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4" /> Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
              </h2>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="text-stone-400 hover:text-stone-600 p-1 cursor-pointer"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {FiltersContent()}

            <div className="mt-8 pt-4 border-t border-stone-200 flex gap-4">
              <button
                onClick={handleReset}
                className="flex-1 py-3 text-xs font-bold border border-stone-300 uppercase tracking-wider text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Reset All
              </button>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 py-3 text-xs font-bold bg-stone-950 text-white uppercase tracking-wider hover:bg-amber-900 cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
