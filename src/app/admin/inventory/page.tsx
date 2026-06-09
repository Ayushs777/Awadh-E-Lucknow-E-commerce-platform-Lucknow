"use client";

import { useEffect, useState } from "react";
import { getProducts, updateVariantStock } from "@/app/admin/actions";
import { Search, RotateCw, Plus, Minus, Check, PackageOpen } from "lucide-react";
import toast from "react-hot-toast";

export default function InventoryPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingSku, setUpdatingSku] = useState<string | null>(null);
  const [stockInputs, setStockInputs] = useState<Record<string, number>>({});

  const loadInventory = async () => {
    setLoading(true);
    try {
      const data = await getProducts();
      setProducts(data);
      
      // Initialize stock inputs state
      const inputs: Record<string, number> = {};
      data.forEach((prod: any) => {
        if (prod.variants && prod.variants.length > 0) {
          prod.variants.forEach((v: any) => {
            inputs[`${prod._id}_${v.sku}`] = v.stock;
          });
        }
      });
      setStockInputs(inputs);
    } catch (e) {
      toast.error("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleStockChange = (prodId: string, sku: string, val: number) => {
    const key = `${prodId}_${sku}`;
    setStockInputs((prev) => ({
      ...prev,
      [key]: Math.max(0, val),
    }));
  };

  const handleUpdateStock = async (prodId: string, sku: string) => {
    const key = `${prodId}_${sku}`;
    const newStock = stockInputs[key];
    setUpdatingSku(sku);
    try {
      await updateVariantStock(prodId, sku, newStock);
      toast.success(`Stock updated for SKU: ${sku}`);
      // Refresh inventory to ensure totals match
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      toast.error("Failed to update stock");
    } finally {
      setUpdatingSku(null);
    }
  };

  const filteredProducts = products.filter((prod) => {
    const nameMatch = (prod.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    const brandMatch = (prod.brand || "").toLowerCase().includes(searchQuery.toLowerCase());
    const skuMatch = prod.variants?.some((v: any) =>
      (v.sku || "").toLowerCase().includes(searchQuery.toLowerCase())
    );
    return nameMatch || brandMatch || skuMatch;
  });

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Inventory Stock Sheets</h1>
          <p className="text-stone-500">Track and manage inventory stock counts per product variant.</p>
        </div>
        <button
          onClick={loadInventory}
          className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white p-2.5 hover:bg-stone-50 transition-colors shadow-sm"
          title="Refresh Inventory"
        >
          <RotateCw className="h-4 w-4 text-stone-600" />
        </button>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center border-b border-stone-200 px-6 py-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search by product, brand, or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-md border border-stone-200 bg-stone-50 pl-10 pr-4 text-sm outline-none focus:border-stone-400 focus:ring-1 focus:ring-stone-400 text-stone-900"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-stone-600">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4 font-semibold">Product Name</th>
                <th className="px-6 py-4 font-semibold">Department</th>
                <th className="px-6 py-4 font-semibold">Total Stock</th>
                <th className="px-6 py-4 font-semibold">Variants Stock (SKU, Color, Size)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-stone-500">
                    Loading inventory details...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-stone-400">
                      <PackageOpen className="h-8 w-8" />
                      <p className="font-medium text-stone-500">No matching items found.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product._id} className="align-top hover:bg-stone-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-stone-900">{product.name}</div>
                      <div className="text-xs text-stone-400 mt-0.5">Brand: {product.brand}</div>
                    </td>
                    <td className="px-6 py-4 text-stone-700">
                      <div>{product.category}</div>
                      {product.subcategory && (
                        <div className="text-xs text-stone-400">{product.subcategory}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold ${
                        product.stock <= 5 
                          ? "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20" 
                          : "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                      }`}>
                        {product.stock} units
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {product.variants && product.variants.length > 0 ? (
                        <div className="flex flex-col gap-3 min-w-[320px]">
                          {product.variants.map((v: any, idx: number) => {
                            const key = `${product._id}_${v.sku}`;
                            const currentVal = stockInputs[key] ?? v.stock;
                            const isChanged = currentVal !== v.stock;

                            return (
                              <div
                                key={v.sku || idx}
                                className="flex items-center justify-between gap-4 p-2.5 rounded-lg bg-stone-50/80 border border-stone-150"
                              >
                                <div className="text-xs">
                                  <div className="font-semibold text-stone-900">{v.sku}</div>
                                  <div className="text-stone-500 mt-0.5">
                                    Color: <span className="font-medium text-stone-700">{v.color}</span> | Size:{" "}
                                    <span className="font-medium text-stone-700">{v.size}</span>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  {/* Decrement */}
                                  <button
                                    type="button"
                                    onClick={() => handleStockChange(product._id, v.sku, currentVal - 1)}
                                    className="rounded border border-stone-200 bg-white p-1 hover:bg-stone-100 transition-colors"
                                  >
                                    <Minus className="h-3.5 w-3.5 text-stone-500" />
                                  </button>

                                  {/* Input field */}
                                  <input
                                    type="number"
                                    value={currentVal}
                                    onChange={(e) =>
                                      handleStockChange(product._id, v.sku, parseInt(e.target.value) || 0)
                                    }
                                    className="h-8 w-12 text-center rounded border border-stone-200 bg-white text-xs font-bold outline-none focus:border-stone-400 text-stone-900"
                                  />

                                  {/* Increment */}
                                  <button
                                    type="button"
                                    onClick={() => handleStockChange(product._id, v.sku, currentVal + 1)}
                                    className="rounded border border-stone-200 bg-white p-1 hover:bg-stone-100 transition-colors"
                                  >
                                    <Plus className="h-3.5 w-3.5 text-stone-500" />
                                  </button>

                                  {/* Save Tick */}
                                  {isChanged && (
                                    <button
                                      type="button"
                                      disabled={updatingSku === v.sku}
                                      onClick={() => handleUpdateStock(product._id, v.sku)}
                                      className="ml-1 rounded-md bg-stone-900 p-1.5 hover:bg-stone-800 text-white transition-colors"
                                      title="Save Stock Count"
                                    >
                                      {updatingSku === v.sku ? (
                                        <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                      ) : (
                                        <Check className="h-3.5 w-3.5" />
                                      )}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="text-xs text-stone-400 italic">No variants configured.</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
