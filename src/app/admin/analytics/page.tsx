"use client";

import { useState, useEffect } from "react";
import { getAdvancedAnalytics } from "@/app/admin/actions";
import {
  TrendingUp, TrendingDown, IndianRupee, ShoppingCart, Clock,
  Package, BarChart2, Minus
} from "lucide-react";

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const STATUS_COLORS: Record<string, string> = {
  Pending: "#f59e0b",
  Paid: "#3b82f6",
  Shipped: "#6366f1",
  Delivered: "#10b981",
  Cancelled: "#ef4444",
  "Return Requested": "#f97316",
  Returned: "#8b5cf6",
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel,
  color = "amber",
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ElementType;
  trend?: number;
  trendLabel?: string;
  color?: string;
}) {
  const colorMap: Record<string, string> = {
    amber: "bg-amber-50 text-amber-800",
    blue: "bg-blue-50 text-blue-800",
    green: "bg-green-50 text-green-800",
    red: "bg-red-50 text-red-800",
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`rounded-xl p-2.5 ${colorMap[color] || colorMap.amber}`}>
          <Icon className="h-5 w-5" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
            trend > 0 ? "bg-green-100 text-green-700" :
            trend < 0 ? "bg-red-100 text-red-700" :
            "bg-stone-100 text-stone-500"
          }`}>
            {trend > 0 ? <TrendingUp className="h-3 w-3" /> :
             trend < 0 ? <TrendingDown className="h-3 w-3" /> :
             <Minus className="h-3 w-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-extrabold tracking-tight text-stone-900">{value}</p>
      <p className="text-sm font-semibold text-stone-700 mt-0.5">{title}</p>
      {subtitle && <p className="text-xs text-stone-500 mt-1">{subtitle}</p>}
      {trendLabel && <p className="text-xs text-stone-400 mt-0.5">{trendLabel}</p>}
    </div>
  );
}

function RevenueBar({ month, revenue, maxRevenue }: { month: string; revenue: number; maxRevenue: number }) {
  const pct = maxRevenue > 0 ? Math.round((revenue / maxRevenue) * 100) : 0;
  return (
    <div className="flex items-end gap-2 flex-col min-w-[52px]">
      <span className="text-[10px] font-bold text-stone-700 text-center leading-tight">
        {revenue > 0 ? `₹${Math.round(revenue / 1000)}k` : "-"}
      </span>
      <div className="w-full bg-stone-100 rounded-t-md overflow-hidden" style={{ height: "80px" }}>
        <div
          className="w-full bg-gradient-to-t from-amber-800 to-amber-500 rounded-t-md transition-all duration-700"
          style={{ height: `${pct}%`, marginTop: `${100 - pct}%` }}
        />
      </div>
      <span className="text-[9px] text-stone-400 text-center leading-tight whitespace-nowrap">{month.split(" ")[0]}</span>
    </div>
  );
}

export default function AdvancedAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdvancedAnalytics()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-stone-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="text-stone-500 text-sm">Failed to load analytics.</div>;
  }

  const maxRevenue = Math.max(...(data.monthlyRevenue || []).map((m: any) => m.revenue), 1);
  const statusEntries = Object.entries(data.statusDist || {}) as [string, number][];
  const totalStatusCount = statusEntries.reduce((s, [, v]) => s + v, 0);

  return (
    <div className="flex flex-col gap-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Advanced Analytics</h1>
        <p className="text-stone-500">Revenue performance, top products, and order insights.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(data.totalRevenue)}
          icon={IndianRupee}
          color="amber"
          subtitle="All time (paid + shipped + delivered)"
        />
        <StatCard
          title="This Month"
          value={formatCurrency(data.thisMonthRevenue)}
          icon={TrendingUp}
          color="green"
          trend={data.revenueGrowth}
          trendLabel={`vs ${formatCurrency(data.lastMonthRevenue)} last month`}
        />
        <StatCard
          title="Total Orders"
          value={data.totalOrders.toLocaleString()}
          icon={ShoppingCart}
          color="blue"
        />
        <StatCard
          title="Pending Orders"
          value={data.pendingOrders.toLocaleString()}
          icon={Clock}
          color="red"
          subtitle="Awaiting confirmation"
        />
      </div>

      {/* Revenue Chart + Top Products */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Revenue Chart */}
        <div className="lg:col-span-3 rounded-xl border border-stone-200 bg-white shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-stone-900">Revenue (Last 6 Months)</h2>
              <p className="text-xs text-stone-400 mt-0.5">Completed orders only</p>
            </div>
            <BarChart2 className="h-5 w-5 text-stone-300" />
          </div>
          <div className="flex items-end gap-3 overflow-x-auto pb-2">
            {(data.monthlyRevenue || []).map((m: any) => (
              <div key={m.month} className="flex-1 min-w-[52px]">
                <RevenueBar month={m.month} revenue={m.revenue} maxRevenue={maxRevenue} />
                <div className="text-center mt-1">
                  <span className="text-[9px] text-stone-400">{m.orders} orders</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="lg:col-span-2 rounded-xl border border-stone-200 bg-white shadow-sm p-6">
          <h2 className="font-bold text-stone-900 mb-5">Top Products</h2>
          <div className="space-y-4">
            {data.topProducts.length === 0 ? (
              <p className="text-sm text-stone-400 text-center py-8">No sales data yet.</p>
            ) : (
              data.topProducts.map((p: any, i: number) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className={`h-6 w-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                    i === 0 ? "bg-amber-800 text-white" :
                    i === 1 ? "bg-stone-700 text-white" :
                    i === 2 ? "bg-amber-600/60 text-white" :
                    "bg-stone-100 text-stone-600"
                  }`}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-900 truncate">{p.name}</p>
                    <p className="text-xs text-stone-400">{p.units} units sold</p>
                  </div>
                  <span className="text-sm font-bold text-stone-800 shrink-0">
                    {formatCurrency(p.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Order Status Distribution */}
      <div className="rounded-xl border border-stone-200 bg-white shadow-sm p-6">
        <h2 className="font-bold text-stone-900 mb-5 flex items-center gap-2">
          <Package className="h-5 w-5 text-stone-400" />
          Order Status Distribution
        </h2>
        <div className="space-y-3">
          {statusEntries.map(([status, count]) => {
            const pct = totalStatusCount > 0 ? Math.round((count / totalStatusCount) * 100) : 0;
            const color = STATUS_COLORS[status] || "#a8a29e";
            return (
              <div key={status} className="flex items-center gap-4">
                <span className="text-sm font-medium text-stone-700 w-36 shrink-0">{status}</span>
                <div className="flex-1 bg-stone-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
                <span className="text-sm font-bold text-stone-900 w-8 text-right">{count}</span>
                <span className="text-xs text-stone-400 w-10 text-right">{pct}%</span>
              </div>
            );
          })}
          {statusEntries.length === 0 && (
            <p className="text-sm text-stone-400 text-center py-6">No orders yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
