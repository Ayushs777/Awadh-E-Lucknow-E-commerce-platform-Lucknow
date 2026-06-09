"use client";

import { getProductById, updateProduct, getCategories, getAttributeDefinitions } from "@/app/admin/actions";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import ImageUpload from "@/components/ImageUpload";

// Modular Sections
import BasicInfoSection from "../components/BasicInfoSection";
import PricingSection from "../components/PricingSection";
import DynamicAttributesSection from "../components/DynamicAttributesSection";
import VariantsSection from "../components/VariantsSection";
import DescriptionSection from "../components/DescriptionSection";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    brand: "Aura-e-Awadh",
    gender: "Women",
    category: "",
    subcategory: "",
    productType: "",
    price: "",
    comparePrice: "",
    description: "",
    status: "Active",
    gstRate: "12",
    tags: "",
  });

  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [activeAttributeNames, setActiveAttributeNames] = useState<string[]>([]);
  const [attributes, setAttributes] = useState<Record<string, string>>({});

  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  // Auto-generate slug (only if not manually edited)
  useEffect(() => {
    if (!loading && !isSlugManuallyEdited && formData.name) {
      setFormData((prev) => ({
        ...prev,
        slug: formData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, ""),
      }));
    }
  }, [formData.name, isSlugManuallyEdited, loading]);

  // Fetch product data and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [product, cats] = await Promise.all([
          getProductById(productId),
          getCategories()
        ]);

        if (product) {
          setFormData({
            name: product.name || "",
            slug: product.slug || "",
            brand: product.brand || "Aura-e-Awadh",
            gender: product.gender || "Women",
            category: product.category || "",
            subcategory: product.subcategory || "",
            productType: product.productType || "",
            price: product.price ? String(product.price) : "",
            comparePrice: product.comparePrice ? String(product.comparePrice) : "",
            description: product.description || "",
            status: product.status || "Active",
            gstRate: product.gstRate ? String(product.gstRate) : "12",
            tags: product.tags && product.tags.length > 0 ? product.tags.join(", ") : "",
          });

          setImages(product.images && product.images.length > 0 ? product.images : (product.image ? [product.image] : []));
          
          setVariants(product.variants ? product.variants.map((v: any) => ({
            size: v.size || "M",
            color: v.color || "",
            price: v.price ? String(v.price) : "",
            stock: String(v.stock ?? 10),
            sku: v.sku || "",
            image: v.image || "",
          })) : []);

          setAttributes(product.attributes || {});
        } else {
          toast.error("Product not found");
          router.push("/admin/products");
        }

        setCategories(cats);
      } catch (e) {
        console.error("Failed to fetch data", e);
        toast.error("Failed to fetch product details");
        router.push("/admin/products");
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchData();
    }
  }, [productId, router]);

  // Fetch dynamic attributes when Category, Subcategory, or Product Type changes
  useEffect(() => {
    const fetchSpecs = async () => {
      if (!loading && formData.category && formData.subcategory && formData.productType) {
        try {
          const def = await getAttributeDefinitions(
            formData.category,
            formData.subcategory,
            formData.productType
          );
          if (def && def.attributeNames) {
            setActiveAttributeNames(def.attributeNames);
            setAttributes((prev) => {
              const nextAttrs = { ...prev };
              def.attributeNames.forEach((name: string) => {
                if (nextAttrs[name] === undefined) {
                  nextAttrs[name] = "";
                }
              });
              return nextAttrs;
            });
          } else {
            setActiveAttributeNames([]);
          }
        } catch (error) {
          console.error("Failed to load attribute definitions", error);
        }
      } else if (!loading) {
        setActiveAttributeNames([]);
      }
    };
    fetchSpecs();
  }, [formData.category, formData.subcategory, formData.productType, loading]);

  // Also initial fetch of dynamic attributes on load if product exists
  useEffect(() => {
    if (productTypeLoadedOnStart()) {
      const fetchInitialSpecs = async () => {
        try {
          const def = await getAttributeDefinitions(
            formData.category,
            formData.subcategory,
            formData.productType
          );
          if (def && def.attributeNames) {
            setActiveAttributeNames(def.attributeNames);
          }
        } catch (err) {
          console.error("Failed loading initial spec values", err);
        }
      };
      fetchInitialSpecs();
    }
  }, [formData.category, formData.subcategory, formData.productType]);

  const productTypeLoadedOnStart = () => {
    return formData.category && formData.subcategory && formData.productType && activeAttributeNames.length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "slug") setIsSlugManuallyEdited(true);

    if (name === "category") {
      setFormData((prev) => ({ ...prev, category: value, subcategory: "", productType: "" }));
      setActiveAttributeNames([]);
    }
    if (name === "subcategory") {
      setFormData((prev) => ({ ...prev, subcategory: value, productType: "" }));
      setActiveAttributeNames([]);
    }
  };

  // Add / Remove Variants
  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        size: "M",
        color: "",
        price: "",
        stock: "10",
        sku: "",
        image: "",
      },
    ]);
  };

  const handleRemoveVariant = (indexToRemove: number) => {
    setVariants((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleVariantChange = (index: number, updatedVariant: any) => {
    setVariants((prev) =>
      prev.map((variant, idx) => (idx === index ? updatedVariant : variant))
    );
  };

  // Description Rich formatting helper
  const handleFormatText = (format: string) => {
    const textarea = document.getElementById("description") as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);
    let replacement = "";

    switch (format) {
      case "bold":
        replacement = `**${selected || "bold text"}**`;
        break;
      case "heading":
        replacement = `\n### ${selected || "Heading"}\n`;
        break;
      case "list":
        replacement = `\n- ${selected || "List item"}\n`;
        break;
      default:
        return;
    }

    setFormData((prev) => ({
      ...prev,
      description: text.substring(0, start) + replacement + text.substring(end),
    }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + replacement.length, start + replacement.length);
    }, 50);
  };

  // AI Description Generator
  const handleAIDescription = () => {
    if (!formData.name) {
      toast.error("Please enter a product name first.");
      return;
    }
    const categoryText = formData.productType || formData.category || "clothing";
    const fabricText = attributes.Fabric ? ` crafted from premium ${attributes.Fabric}` : "";
    const generated = `Indulge in timeless ethnic elegance with our newly curated **${formData.name}**. Perfectly styled for occasionwear, this ${categoryText}${fabricText} features a flattering ${attributes.Fit || "Regular"} fit, featuring a clean ${attributes.Pattern || "Solid"} pattern and elegant design details.\n\n### Product Highlights\n- **Fabric**: ${attributes.Fabric || "Premium Cotton"}\n- **Pattern**: ${attributes.Pattern || "Solid"}\n- **Fit**: ${attributes.Fit || "Regular"}\n- **Occasion**: ${attributes.Occasion || "Festive"}\n- Designed with traditional Lucknow-inspired heritage tailoring.`;
    
    setFormData((prev) => ({ ...prev, description: generated }));
    toast.success("AI description generated!");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Please upload at least one image.");
      return;
    }

    // Validation: Require at least 1 variant
    if (variants.length === 0) {
      toast.error("At least 1 variant is required to save the product.");
      return;
    }

    // Verify variants values
    for (const v of variants) {
      if (!v.color.trim()) {
        toast.error("Each variant requires a color value.");
        return;
      }
      if (!v.stock || Number(v.stock) < 0) {
        toast.error("Each variant requires a valid non-negative stock count.");
        return;
      }
    }

    // Verify variants SKUs are unique
    const skus = variants.map((v) => v.sku.trim());
    const hasDuplicateSku = skus.some((sku, index) => skus.indexOf(sku) !== index);
    if (hasDuplicateSku) {
      toast.error("Duplicate SKUs detected. Each variant must have a unique SKU.");
      return;
    }

    setSaving(true);
    const loadingToast = toast.loading("Updating product...");

    try {
      const formattedVariants = variants.map((v) => ({
        size: v.size,
        color: v.color || "Default",
        price: v.price ? Number(v.price) : undefined,
        stock: Number(v.stock),
        sku: v.sku || `SKU-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        image: v.image || undefined,
      }));

      // Filter attributes to only active spec names
      const filteredAttributes: Record<string, string> = {};
      activeAttributeNames.forEach((name) => {
        filteredAttributes[name] = attributes[name] || "";
      });

      await updateProduct(productId, {
        ...formData,
        price: Number(formData.price),
        comparePrice: formData.comparePrice ? Number(formData.comparePrice) : undefined,
        gstRate: Number(formData.gstRate || 12) as any,
        tags: formData.tags ? formData.tags.split(",").map((t: string) => t.trim()).filter(Boolean) : [],
        images,
        variants: formattedVariants,
        attributes: filteredAttributes,
      });

      toast.success("Product updated successfully!", { id: loadingToast });
      router.push("/admin/products");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update product.", { id: loadingToast });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-stone-500">Loading product details...</div>;
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/products"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-stone-200 text-stone-600 transition-colors hover:bg-stone-50 hover:text-stone-900"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Edit Product</h1>
          <p className="text-stone-500">Modify variants, attributes, and images.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        {/* Basic Info */}
        <BasicInfoSection
          formData={formData}
          categories={categories}
          onChange={handleChange}
        />

        {/* Pricing */}
        <PricingSection
          price={formData.price}
          comparePrice={formData.comparePrice}
          gstRate={formData.gstRate}
          onChange={handleChange}
        />

        {/* Images */}
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-semibold border-b border-stone-100 pb-3 text-stone-900">Product Media</h2>
          <ImageUpload value={images} onChange={setImages} />
        </div>

        {/* Dynamic Category Specifications */}
        <DynamicAttributesSection
          productType={formData.productType}
          activeAttributeNames={activeAttributeNames}
          attributes={attributes}
          onChange={(name, val) => setAttributes((prev) => ({ ...prev, [name]: val }))}
        />

        {/* Variants Section */}
        <VariantsSection
          variants={variants}
          images={images}
          productName={formData.name}
          brandName={formData.brand}
          onAdd={handleAddVariant}
          onRemove={handleRemoveVariant}
          onChange={handleVariantChange}
        />

        {/* Description */}
        <DescriptionSection
          description={formData.description}
          onFormatText={handleFormatText}
          onAIDescription={handleAIDescription}
          onChange={handleChange}
        />

        {/* Save/Cancel Actions */}
        <div className="flex flex-col sm:flex-row sm:justify-end gap-4">
          <Link
            href="/admin/products"
            className="inline-flex items-center justify-center rounded-md border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || variants.length === 0}
            className="inline-flex items-center justify-center rounded-md bg-stone-900 px-7 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer animate-all"
          >
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Updating..." : "Update Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
