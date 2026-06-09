"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, FolderTree, CornerDownRight, Folder } from "lucide-react";
import { getCategories, createCategory, deleteCategory } from "@/app/admin/actions";
import toast from "react-hot-toast";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: "", description: "", parent: "" });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;

    const slug = newCategory.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const loadingToast = toast.loading("Adding category...");
    try {
      await createCategory({
        name: newCategory.name,
        slug,
        description: newCategory.description,
        parent: newCategory.parent || null,
      });
      toast.success("Category added successfully!", { id: loadingToast });
      setNewCategory({ name: "", description: "", parent: "" });
      setIsAdding(false);
      fetchCategories();
    } catch (error) {
      toast.error("Failed to add category", { id: loadingToast });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category? Any children categories will have their parent set to None.")) return;

    const loadingToast = toast.loading("Deleting category...");
    try {
      await deleteCategory(id);
      toast.success("Category deleted", { id: loadingToast });
      fetchCategories();
    } catch (error) {
      toast.error("Failed to delete category", { id: loadingToast });
    }
  };

  // Build tree on the client side
  const buildTree = (list: any[]) => {
    const map: Record<string, any> = {};
    const roots: any[] = [];

    list.forEach((cat) => {
      map[cat._id] = { ...cat, children: [] };
    });

    list.forEach((cat) => {
      const parentId = cat.parent && typeof cat.parent === "object" ? cat.parent._id : cat.parent;
      if (parentId && map[parentId]) {
        map[parentId].children.push(map[cat._id]);
      } else {
        roots.push(map[cat._id]);
      }
    });

    return roots;
  };

  const categoryTree = buildTree(categories);

  function CategoryNode({ node, level }: { node: any; level: number }) {
    return (
      <div className="space-y-3">
        <div
          style={{ marginLeft: `${level > 0 ? level * 2 : 0}rem` }}
          className={`flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 transition-all shadow-sm ${
            level === 0 ? "ring-1 ring-stone-100" : ""
          }`}
        >
          <div className="flex items-center gap-3">
            {level > 0 ? (
              <CornerDownRight className="h-4 w-4 text-stone-400 shrink-0" />
            ) : (
              <Folder className="h-5 w-5 text-amber-700 shrink-0 fill-amber-50" />
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-stone-900">{node.name}</span>
                <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-mono text-stone-500">
                  {node.slug}
                </span>
              </div>
              {node.description && (
                <p className="text-xs text-stone-500 mt-1">{node.description}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => handleDelete(node._id)}
            className="text-stone-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
            title="Delete Category"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        {node.children && node.children.length > 0 && (
          <div className="space-y-3 relative before:absolute before:left-3 before:top-0 before:bottom-0 before:w-0.5 before:bg-stone-100">
            {node.children.map((child: any) => (
              <CategoryNode key={child._id} node={child} level={level + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Categories Hierarchy</h1>
          <p className="text-stone-500">Manage store category departments, subcategories, and clothing item types.</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="inline-flex items-center justify-center rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-stone-800 shadow-sm"
        >
          <Plus className="mr-2 h-4 w-4" />
          {isAdding ? "Cancel" : "Add Category"}
        </button>
      </div>

      {isAdding && (
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <form onSubmit={handleCreate} className="flex flex-col gap-6">
            <h2 className="font-bold text-lg text-stone-900 border-b border-stone-100 pb-2">New Category Info</h2>
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-stone-700">Category Name</label>
                <input
                  required
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  placeholder="e.g. Saree, Men, Kurtas"
                  className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-stone-400 focus:bg-white transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-stone-700">Parent Category</label>
                <select
                  value={newCategory.parent}
                  onChange={(e) => setNewCategory({ ...newCategory, parent: e.target.value })}
                  className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-stone-400 focus:bg-white transition-colors cursor-pointer"
                >
                  <option value="">None (Top-Level Category)</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name} {cat.parent ? `(Child of ${typeof cat.parent === 'object' ? cat.parent.name : 'Category'})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 sm:col-span-3">
                <label className="text-sm font-semibold text-stone-700">Description (Optional)</label>
                <input
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  placeholder="e.g. Premium traditional Lucknow embroidery items"
                  className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-stone-400 focus:bg-white transition-colors"
                />
              </div>
            </div>
            <div className="flex justify-end border-t border-stone-100 pt-4">
              <button
                type="submit"
                className="rounded-lg bg-stone-900 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-800 transition-colors shadow-sm"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-stone-500 font-medium">Loading categories...</div>
        ) : categoryTree.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 p-16 text-center">
            <FolderTree className="mx-auto h-12 w-12 text-stone-400 mb-4 animate-pulse" />
            <h3 className="font-semibold text-stone-900 text-lg">No departments found</h3>
            <p className="mt-1 text-sm text-stone-500 max-w-sm mx-auto">Create your first category and subcategory departments to map your clothing inventory correctly.</p>
          </div>
        ) : (
          categoryTree.map((rootNode) => (
            <CategoryNode key={rootNode._id} node={rootNode} level={0} />
          ))
        )}
      </div>
    </div>
  );
}
