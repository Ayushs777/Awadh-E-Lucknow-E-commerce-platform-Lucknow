"use client";

import { useState, useEffect } from "react";
import { getAuditLogs } from "@/app/admin/actions";
import {
  Package, ShoppingCart, Users, Tag, FolderTree, Settings, BarChart3,
  Filter, RefreshCw, Search
} from "lucide-react";

const RESOURCE_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  product: { icon: Package, color: "text-blue-700", bg: "bg-blue-50" },
  order: { icon: ShoppingCart, color: "text-green-700", bg: "bg-green-50" },
  user: { icon: Users, color: "text-purple-700", bg: "bg-purple-50" },
  coupon: { icon: Tag, color: "text-orange-700", bg: "bg-orange-50" },
  category: { icon: FolderTree, color: "text-amber-700", bg: "bg-amber-50" },
  settings: { icon: Settings, color: "text-stone-700", bg: "bg-stone-100" },
  inventory: { icon: BarChart3, color: "text-rose-700", bg: "bg-rose-50" },
};

const RESOURCE_TYPES = ["All", "product", "order", "user", "coupon", "category", "settings", "inventory"];

function timeAgo(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function AuditLogPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await getAuditLogs(200);
      setLogs(data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter((log) => {
    const matchType = typeFilter === "All" || log.resourceType === typeFilter;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      log.action?.toLowerCase().includes(q) ||
      log.adminEmail?.toLowerCase().includes(q) ||
      log.resourceName?.toLowerCase().includes(q) ||
      log.details?.toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Audit Log</h1>
          <p className="text-stone-500">Track all admin actions across the platform.</p>
        </div>
        <button
          onClick={fetchLogs}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-colors shadow-sm cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-stone-200 px-5 py-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search by action, admin, resource..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full rounded-lg border border-stone-200 bg-stone-50 pl-9 pr-3 text-sm outline-none focus:border-stone-400 text-stone-900"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-stone-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-9 rounded-lg border border-stone-200 bg-stone-50 px-3 text-sm text-stone-700 outline-none focus:border-stone-400 cursor-pointer capitalize"
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <span className="text-sm text-stone-500">{filtered.length} logs</span>
        </div>

        {/* Log Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-stone-600">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Action</th>
                <th className="px-5 py-3 font-semibold">Resource</th>
                <th className="px-5 py-3 font-semibold">Admin</th>
                <th className="px-5 py-3 font-semibold">Details</th>
                <th className="px-5 py-3 font-semibold text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-5 py-3">
                      <div className="h-7 rounded-lg bg-stone-100 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-stone-400">
                    {logs.length === 0 ? "No audit logs recorded yet. Admin actions will appear here." : "No logs match your filters."}
                  </td>
                </tr>
              ) : (
                filtered.map((log) => {
                  const config = RESOURCE_CONFIG[log.resourceType] || RESOURCE_CONFIG.product;
                  const Icon = config.icon;
                  return (
                    <tr key={log._id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${config.bg} ${config.color}`}>
                          <Icon className="h-3.5 w-3.5" />
                          {log.resourceType}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="font-semibold text-stone-800">{log.action}</span>
                      </td>
                      <td className="px-5 py-3">
                        {log.resourceName ? (
                          <span className="text-stone-700">{log.resourceName}</span>
                        ) : (
                          <span className="text-stone-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-xs text-stone-500">{log.adminEmail}</span>
                      </td>
                      <td className="px-5 py-3 max-w-xs">
                        <span className="text-xs text-stone-500 truncate block">
                          {log.details || "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <span className="text-xs text-stone-400">{timeAgo(log.createdAt)}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
