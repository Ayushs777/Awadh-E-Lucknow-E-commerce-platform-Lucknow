"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronRight, ShieldCheck, Truck } from "lucide-react";
import type { Product } from "@/lib/products";
import AddToCartButton from "@/components/AddToCartButton";
import BuyItNowButton from "@/components/BuyItNowButton";
import WishlistButton from "@/components/WishlistButton";

interface ProductDetailsClientProps {
  product: Product;
  slug: string;
  initialIsWished: boolean;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function ProductDetailsClient({
  product,
  slug,
  initialIsWished,
}: ProductDetailsClientProps) {
  // 1. Setup multi-image gallery
  const productImages = product.images && product.images.length > 0 ? product.images : [product.image];
  const [selectedImage, setSelectedImage] = useState(productImages[0]);

  // 2. Setup variants selection
  const uniqueSizes = Array.from(new Set(product.variants?.map((v) => v.size).filter(Boolean) || []));
  const uniqueColors = Array.from(new Set(product.variants?.map((v) => v.color).filter(Boolean) || []));

  // Pre-select first available variant
  const initialVariant = product.variants?.find((v) => v.stock > 0) || product.variants?.[0];

  const [selectedSize, setSelectedSize] = useState<string | undefined>(initialVariant?.size);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(initialVariant?.color);

  // 3. Find matching active variant details
  const activeVariant = product.variants?.find(
    (v) => v.size === selectedSize && v.color === selectedColor
  );

  // Update selected image if variant has a dedicated image
  useEffect(() => {
    if (activeVariant?.image) {
      setSelectedImage(activeVariant.image);
    }
  }, [activeVariant]);

  // Handle variant dependencies safely
  const handleSizeChange = (size: string) => {
    if (isSizeOutOfStock(size)) return;
    setSelectedSize(size);
    // Keep color if available in this size, else find first color available
    const hasColor = product.variants?.some((v) => v.size === size && v.color === selectedColor);
    if (!hasColor) {
      const availableColor = product.variants?.find((v) => v.size === size)?.color;
      if (availableColor) {
        setSelectedColor(availableColor);
      }
    }
  };

  const handleColorChange = (color: string) => {
    if (isColorOutOfStock(color)) return;
    setSelectedColor(color);
    // Keep size if available in this color, else find first size available
    const hasSize = product.variants?.some((v) => v.color === color && v.size === selectedSize);
    if (!hasSize) {
      const availableSize = product.variants?.find((v) => v.color === color)?.size;
      if (availableSize) {
        setSelectedSize(availableSize);
      }
    }
  };

  // Determine active price details
  const activePrice = activeVariant && activeVariant.price !== undefined && activeVariant.price !== null
    ? activeVariant.price
    : product.price;

  const activeComparePrice = product.comparePrice;
  const activeDiscount = (activeComparePrice && activeComparePrice > activePrice)
    ? Math.round(((activeComparePrice - activePrice) / activeComparePrice) * 100)
    : 0;

  const activeStock = activeVariant ? activeVariant.stock : product.stock;
  const activeSku = activeVariant ? activeVariant.sku : "";

  // Helper check if size is out of stock in all colors
  const isSizeOutOfStock = (size: string) => {
    const sizeVariants = product.variants?.filter((v) => v.size === size) || [];
    return sizeVariants.length > 0 && sizeVariants.every((v) => v.stock <= 0);
  };

  // Helper check if color is out of stock in selected size
  const isColorOutOfStock = (color: string) => {
    if (!selectedSize) return false;
    const variant = product.variants?.find((v) => v.size === selectedSize && v.color === color);
    return !variant || variant.stock <= 0;
  };

  function categoryHref(cat: string) {
    return `/category/${cat.toLowerCase().replace(/\s+/g, "-")}`;
  }

  return (
    <div>
      <nav className="mb-8 flex items-center gap-2 overflow-hidden text-sm text-stone-500">
        <Link href="/" className="flex items-center gap-1 transition hover:text-amber-800">
          <ArrowLeft className="h-4 w-4" /> Home
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" />
        <Link href={categoryHref(product.category)} className="transition hover:text-amber-800">
          {product.category}
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" />
        <span className="truncate font-medium text-stone-950">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        {/* Left Side: Images Gallery */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100 border border-stone-200 shadow-sm">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-center transition-all duration-300"
              priority
            />
            {activeDiscount > 0 && (
              <span className="absolute top-4 left-4 bg-amber-900 text-white font-bold text-xs px-3 py-1.5 uppercase tracking-wider">
                {activeDiscount}% OFF
              </span>
            )}
          </div>
          {productImages.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {productImages.map((img, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setSelectedImage(img)}
                  className={`relative aspect-[3/4] cursor-pointer overflow-hidden bg-stone-100 transition border ${
                    selectedImage === img
                      ? "border-amber-800 ring-2 ring-amber-800/20"
                      : "border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    fill
                    sizes="(min-width: 1024px) 10vw, 20vw"
                    className="object-cover object-center"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Product Details */}
        <div className="flex flex-col">
          <div className="border-b border-stone-200 pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
              {product.brand || "Aura-e-Awadh"}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-stone-950 lg:text-4xl">
              {product.name}
            </h1>
            <p className="mt-1 text-sm text-stone-500">Gender: {product.gender || "Women"}</p>
          </div>

          {/* Pricing Info */}
          <div className="my-5 flex items-baseline gap-3">
            <p className="text-3xl font-bold text-stone-950">{formatCurrency(activePrice)}</p>
            {activeComparePrice && activeComparePrice > activePrice && (
              <>
                <p className="text-lg text-stone-400 line-through">
                  {formatCurrency(activeComparePrice)}
                </p>
                <p className="text-sm font-semibold text-amber-800">
                  ({activeDiscount}% OFF)
                </p>
              </>
            )}
          </div>

          {/* Stock Display */}
          <div className="mb-6">
            <p className={`text-sm font-semibold ${activeStock > 0 ? "text-emerald-700" : "text-red-600"}`}>
              {activeStock > 0 ? `In Stock: ${activeStock} left` : "Out of Stock"}
            </p>
            {activeSku && (
              <p className="mt-1 text-xs text-stone-400 font-mono">SKU: {activeSku}</p>
            )}
          </div>

          {/* Variant Selector System */}
          {product.variants && product.variants.length > 0 && (
            <div className="border-t border-stone-200 py-6 space-y-6">
              {/* Color Selection */}
              {uniqueColors.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Color: <span className="text-stone-900 font-semibold">{selectedColor}</span>
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {uniqueColors.map((color) => {
                      const isOutOfStock = isColorOutOfStock(color);
                      const isSelected = selectedColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleColorChange(color)}
                          className={`px-4 py-2 text-sm font-medium border transition ${
                            isSelected
                              ? "border-amber-800 bg-amber-50/50 text-amber-900 font-semibold"
                              : isOutOfStock
                              ? "border-stone-200 text-stone-300 line-through cursor-not-allowed"
                              : "border-stone-300 text-stone-700 hover:border-stone-950"
                          }`}
                        >
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              {uniqueSizes.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Size: <span className="text-stone-900 font-semibold">{selectedSize}</span>
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {uniqueSizes.map((size) => {
                      const isOutOfStock = isSizeOutOfStock(size);
                      const isSelected = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleSizeChange(size)}
                          className={`h-11 min-w-[44px] px-3 flex items-center justify-center text-sm font-bold border transition ${
                            isSelected
                              ? "border-stone-950 bg-stone-950 text-white"
                              : isOutOfStock
                              ? "border-stone-200 text-stone-300 line-through cursor-not-allowed"
                              : "border-stone-300 text-stone-700 hover:border-stone-950"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Description (Rich Text support) */}
          <div className="border-t border-stone-200 py-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-3">
              Description
            </h3>
            <div
              className="prose prose-stone max-w-none text-base leading-8 text-stone-600"
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </div>

          {/* Clothing Attributes specifications */}
          {product.attributes && Object.keys(product.attributes).length > 0 && (
            <div className="border-t border-stone-200 py-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-4">
                Specifications
              </h3>
              <div className="border border-stone-200 bg-stone-50/50">
                <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-stone-200">
                  <div className="divide-y divide-stone-200 flex flex-col">
                    {Object.entries(product.attributes)
                      .slice(0, Math.ceil(Object.keys(product.attributes).length / 2))
                      .map(([key, val]) => (
                        <div key={key} className="grid grid-cols-2 px-4 py-3 text-sm">
                          <dt className="text-stone-500 font-medium">{key}</dt>
                          <dd className="text-stone-900 font-semibold">{val}</dd>
                        </div>
                      ))}
                  </div>
                  <div className="divide-y divide-stone-200 flex flex-col">
                    {Object.entries(product.attributes)
                      .slice(Math.ceil(Object.keys(product.attributes).length / 2))
                      .map(([key, val]) => (
                        <div key={key} className="grid grid-cols-2 px-4 py-3 text-sm">
                          <dt className="text-stone-500 font-medium">{key}</dt>
                          <dd className="text-stone-900 font-semibold">{val}</dd>
                        </div>
                      ))}
                  </div>
                </dl>
              </div>
            </div>
          )}

          {/* Purchase Actions */}
          <div className="mt-4 border-t border-stone-200 pt-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <AddToCartButton
                  product={product}
                  selectedSize={selectedSize}
                  selectedColor={selectedColor}
                  variantSku={activeSku}
                  priceOverride={activeVariant?.price}
                  disabled={activeStock <= 0}
                />
              </div>
              <div className="w-16 h-[60px]">
                <WishlistButton slug={slug} initialIsWished={initialIsWished} />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <BuyItNowButton
                product={product}
                selectedSize={selectedSize}
                selectedColor={selectedColor}
                variantSku={activeSku}
                priceOverride={activeVariant?.price}
                disabled={activeStock <= 0}
              />
            </div>
          </div>

          {/* Quality & Trust statements */}
          <div className="mt-8 flex flex-col gap-4 bg-stone-50 p-6 border border-stone-200">
            <div className="flex items-center gap-3 text-stone-700">
              <ShieldCheck className="h-6 w-6 text-emerald-600" />
              <span className="font-medium">100% Genuine Quality Product</span>
            </div>
            <div className="flex items-center gap-3 text-stone-700">
              <Truck className="h-6 w-6 text-stone-950" />
              <span className="font-medium">Free Shipping & Returns across India</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
