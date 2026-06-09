"use client";

import { useState, useEffect } from "react";
import { Plus, Search, RotateCw } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

import {
  getProducts,
  deleteProduct,
  duplicateProduct,
  bulkDeleteProducts,
  bulkUpdateProductStatus,
  bulkApplyProductDiscount,
  bulkAssignProductCategory,
  getCategories,
} from "@/app/admin/actions";

import ListFiltersSidebar from "./components/ListFiltersSidebar";
import ListTable from "./components/ListTable";
import ListBulkBar from "./components/ListBulkBar";
import ListPagination from "./components/ListPagination";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Debounce
  const [searchVal, setSearchVal] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Filters State
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [stockStatus, setStockStatus] = useState("");
  const [productStatus, setProductStatus] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");

  // Sorting & Pagination State
  const [sortBy, setSortBy] = useState("date"); // "price" | "name" | "date" | "stock"
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // Selection State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkLoading, setIsBulkLoading] = useState(false);

  // Bulk Panel Configuration state
  const [bulkActionType, setBulkActionType] = useState(""); // "" | "delete" | "status" | "discount" | "category"
  const [bulkStatusValue, setBulkStatusValue] = useState("Active");
  const [bulkDiscountValue, setBulkDiscountValue] = useState("");
  const [bulkCategoryValue, setBulkCategoryValue] = useState("");

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchVal);
      setPage(1); // Reset page on search
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  // Load categories list for sidebar selection
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        console.error("Failed loading categories", err);
      }
    };
    loadCategories();
  }, []);

  // Fetch products reactively
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProducts({
        page,
        limit,
        search: searchQuery,
        category: selectedCategory || undefined,
        subcategory: selectedSubcategory || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        stockStatus: (stockStatus as any) || undefined,
        productStatus: (productStatus as any) || undefined,
        brand: selectedBrand || undefined,
        sortBy,
        sortOrder,
      });

      if (res && res.products) {
        setProducts(res.products);
        setTotalPages(res.totalPages || 1);
        setTotalProducts(res.total || 0);
      } else {
        setProducts([]);
        setTotalPages(1);
        setTotalProducts(0);
      }
    } catch (err) {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [
    page,
    limit,
    searchQuery,
    selectedCategory,
    selectedSubcategory,
    minPrice,
    maxPrice,
    stockStatus,
    productStatus,
    selectedBrand,
    sortBy,
    sortOrder,
  ]);

  const handleResetFilters = () => {
    setSearchVal("");
    setSelectedCategory("");
    setSelectedSubcategory("");
    setMinPrice("");
    setMaxPrice("");
    setStockStatus("");
    setProductStatus("");
    setSelectedBrand("");
    setSortBy("date");
    setSortOrder("desc");
    setPage(1);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(products.map((p) => p._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
    setPage(1);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    const loadToast = toast.loading("Deleting product...");
    try {
      await deleteProduct(id);
      toast.success("Product deleted successfully!", { id: loadToast });
      fetchProducts();
    } catch (e) {
      toast.error("Failed to delete product", { id: loadToast });
    }
  };

  const handleDuplicate = async (id: string) => {
    const loadToast = toast.loading("Duplicating product...");
    try {
      await duplicateProduct(id);
      toast.success("Product duplicated successfully!", { id: loadToast });
      fetchProducts();
    } catch (e) {
      toast.error("Failed to duplicate product", { id: loadToast });
    }
  };

  const handleBulkAction = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkLoading(true);
    const loadToast = toast.loading(`Applying bulk action on ${selectedIds.length} items...`);
    try {
      if (bulkActionType === "delete") {
        if (confirm(`Are you sure you want to delete ${selectedIds.length} products?`)) {
          await bulkDeleteProducts(selectedIds);
          toast.success("Selected products deleted", { id: loadToast });
        } else {
          toast.dismiss(loadToast);
          setIsBulkLoading(false);
          return;
        }
      } else if (bulkActionType === "status") {
        await bulkUpdateProductStatus(selectedIds, bulkStatusValue as any);
        toast.success(`Updated status to ${bulkStatusValue}`, { id: loadToast });
      } else if (bulkActionType === "discount") {
        const discountAmt = Number(bulkDiscountValue);
        if (isNaN(discountAmt) || discountAmt < 1 || discountAmt > 100) {
          toast.error("Please enter a valid discount percentage (1-100)", { id: loadToast });
          setIsBulkLoading(false);
          return;
        }
        await bulkApplyProductDiscount(selectedIds, discountAmt);
        toast.success(`Discount of ${discountAmt}% applied successfully!`, { id: loadToast });
      } else if (bulkActionType === "category") {
        if (!bulkCategoryValue) {
          toast.error("Please select a target category", { id: loadToast });
          setIsBulkLoading(false);
          return;
        }
        await bulkAssignProductCategory(selectedIds, bulkCategoryValue);
        toast.success(`Assigned category to ${bulkCategoryValue}`, { id: loadToast });
      }

      setSelectedIds([]);
      setBulkActionType("");
      fetchProducts();
    } catch (error) {
      toast.error("Bulk action failed", { id: loadToast });
    } finally {
      setIsBulkLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Products Catalog</h1>
          <p className="text-stone-500">Manage products, configure variants, and deploy discount structures.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center rounded-lg bg-stone-990 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-stone-800 shadow-sm"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[250px_1fr] items-start">
        {/* Left Filter Sidebar */}
        <ListFiltersSidebar
          categories={categories}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedSubcategory={selectedSubcategory}
          setSelectedSubcategory={setSelectedSubcategory}
          selectedBrand={selectedBrand}
          setSelectedBrand={setSelectedBrand}
          minPrice={minPrice}
          setMinPrice={setMinPrice}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          stockStatus={stockStatus}
          setStockStatus={setStockStatus}
          productStatus={productStatus}
          setProductStatus={setProductStatus}
          onReset={handleResetFilters}
        />

        {/* Right Data Grid Panel */}
        <div className="space-y-4">
          {/* Toolbar Search Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search name, category, or SKU..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="h-9 w-full rounded-md border border-stone-200 bg-stone-50 pl-10 pr-4 text-sm outline-none focus:border-stone-400 focus:ring-1 focus:ring-stone-400 text-stone-900"
              />
            </div>

            <button
              type="button"
              onClick={fetchProducts}
              className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white p-2 text-stone-600 hover:bg-stone-50 shadow-xs cursor-pointer"
              title="Reload Catalog"
            >
              <RotateCw className="h-4 w-4" />
            </button>
          </div>

          {/* Bulk Action Panel */}
          <ListBulkBar
            selectedIds={selectedIds}
            categories={categories}
            bulkActionType={bulkActionType}
            setBulkActionType={setBulkActionType}
            bulkStatusValue={bulkStatusValue}
            setBulkStatusValue={setBulkStatusValue}
            bulkDiscountValue={bulkDiscountValue}
            setBulkDiscountValue={setBulkDiscountValue}
            bulkCategoryValue={bulkCategoryValue}
            setBulkCategoryValue={setBulkCategoryValue}
            onApply={handleBulkAction}
            isBulkLoading={isBulkLoading}
          />

          {/* Advanced Data Table Grid */}
          <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
            <ListTable
              products={products}
              loading={loading}
              selectedIds={selectedIds}
              onSelectAll={handleSelectAll}
              onSelectOne={handleSelectOne}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
            />

            {/* Pagination Footer */}
            {products.length > 0 && (
              <ListPagination
                page={page}
                totalPages={totalPages}
                totalProducts={totalProducts}
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                loading={loading}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
