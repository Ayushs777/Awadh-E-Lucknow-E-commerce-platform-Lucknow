"use client";

import { getProducts, getOrders, getClerkUsers } from "@/app/admin/actions";
import { DollarSign, Package, ShoppingCart, Users, ArrowUpRight, TrendingUp, BarChart3, PieChart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminDashboard() {
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [fetchedProducts, fetchedOrders, fetchedUsers] = await Promise.all([
          getProducts(),
          getOrders(),
          getClerkUsers()
        ]);
        setProducts(fetchedProducts);
        setOrders(fetchedOrders);
        setUserCount(fetchedUsers.length);
      } catch (e) {
        console.error("Failed to load dashboard data", e);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const totalRevenue = orders
    .filter(o => o.status === 'Delivered' || o.status === 'Shipped' || o.status === 'Paid')
    .reduce((sum, order) => sum + order.total, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const recentOrders = orders.slice(0, 5);

  // 1. Line Chart Calculations (Daily Revenue for Last 7 Days)
  const dailyDates: string[] = [];
  const dailyAmounts: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    dailyDates.push(dateStr);
    
    // Sum orders on this day
    const dayTotal = orders
      .filter(o => {
        const orderDate = new Date(o.date);
        return orderDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) === dateStr &&
               (o.status === 'Paid' || o.status === 'Shipped' || o.status === 'Delivered');
      })
      .reduce((sum, o) => sum + o.total, 0);
    dailyAmounts.push(dayTotal);
  }

  const maxDailyAmount = Math.max(...dailyAmounts, 1000);
  const linePoints = dailyAmounts.map((amt, idx) => {
    const x = 40 + idx * 70; // Map across width (40 to 460)
    const y = 170 - (amt / maxDailyAmount) * 140; // Map across height (170 down to 30)
    return { x, y };
  });

  const linePathD = linePoints.reduce((acc, p, idx) => {
    return acc + `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y} `;
  }, "");

  const areaPathD = linePoints.length > 0 
    ? `${linePathD} L ${linePoints[linePoints.length - 1].x} 170 L ${linePoints[0].x} 170 Z`
    : "";

  // 2. Donut Chart Calculations (Category Distribution)
  const categoryCounts: Record<string, number> = {};
  products.forEach(p => {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
  });
  const categoryEntries = Object.entries(categoryCounts).slice(0, 4); // Top 4 categories
  const totalProducts = products.length || 1;
  
  let accumulatedPercent = 0;
  const donutSlices = categoryEntries.map(([name, val], idx) => {
    const percent = (val / totalProducts) * 100;
    const strokeDash = `${percent} ${100 - percent}`;
    const strokeOffset = 100 - accumulatedPercent + 25; // starting from top
    accumulatedPercent += percent;
    
    const colors = ["stroke-amber-900", "stroke-indigo-600", "stroke-rose-600", "stroke-emerald-600"];
    const textColors = ["text-amber-900", "text-indigo-600", "text-rose-600", "text-emerald-600"];
    const bgColors = ["bg-amber-900", "bg-indigo-600", "bg-rose-600", "bg-emerald-600"];

    return {
      name,
      val,
      percent: Math.round(percent),
      strokeDash,
      strokeOffset,
      color: colors[idx % colors.length],
      textColor: textColors[idx % textColors.length],
      bgColor: bgColors[idx % bgColors.length]
    };
  });

  // 3. Status Bar Chart Calculations
  const statusLabels = ["Pending", "Shipped", "Delivered", "Cancelled"];
  const statusValues = statusLabels.map(label => 
    orders.filter(o => o.status === label).length
  );
  const maxStatusValue = Math.max(...statusValues, 1);

  if (loading) {
    return <div className="p-8 text-center text-stone-500 font-semibold">Loading dashboard overview...</div>;
  }

  return (
    <div className="flex flex-col gap-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Dashboard Overview</h1>
        <p className="text-stone-500">Welcome to your store's live control panel metrics.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Revenue */}
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-sm font-semibold text-stone-500">Total Revenue</h3>
            <div className="rounded-full bg-green-50 p-2">
              <DollarSign className="h-4 w-4 text-green-600" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-bold text-stone-950">{formatCurrency(totalRevenue)}</span>
            <span className="flex items-center text-xs font-semibold text-green-600 mt-1">
              <ArrowUpRight className="mr-1 h-3 w-3" />
              +14.2% from last month
            </span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-sm font-semibold text-stone-500">Orders</h3>
            <div className="rounded-full bg-blue-50 p-2">
              <ShoppingCart className="h-4 w-4 text-blue-600" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-bold text-stone-950">{orders.length}</span>
            <span className="flex items-center text-xs font-semibold text-green-600 mt-1">
              <ArrowUpRight className="mr-1 h-3 w-3" />
              +9.6% from last week
            </span>
          </div>
        </div>

        {/* Total Products */}
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-sm font-semibold text-stone-500">Products</h3>
            <div className="rounded-full bg-purple-50 p-2">
              <Package className="h-4 w-4 text-purple-600" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-bold text-stone-950">{products.length}</span>
            <span className="flex items-center text-xs font-semibold text-stone-500 mt-1">
              Active in {new Set(products.map(p => p.category)).size} categories
            </span>
          </div>
        </div>

        {/* Total Users */}
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-sm font-semibold text-stone-500">Active Users</h3>
            <div className="rounded-full bg-orange-50 p-2">
              <Users className="h-4 w-4 text-orange-600" />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-2xl font-bold text-stone-950">{userCount}</span>
            <span className="flex items-center text-xs font-semibold text-green-600 mt-1">
              <ArrowUpRight className="mr-1 h-3 w-3" />
              +5.4% new registrations
            </span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Sales Revenue Trend Line Chart */}
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-2 flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="text-base font-bold text-stone-950 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-amber-800" /> Revenue Growth Trend (Daily)
            </h3>
            <p className="text-xs text-stone-500 mt-1">Sales volume calculated for completed payment routes.</p>
          </div>
          
          <div className="w-full flex justify-center py-4">
            <svg viewBox="0 0 500 200" className="w-full max-w-lg overflow-visible">
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#78350f" stopOpacity="0.25"/>
                  <stop offset="100%" stopColor="#78350f" stopOpacity="0.00"/>
                </linearGradient>
              </defs>
              
              {/* Grid Lines */}
              <line x1="40" y1="30" x2="460" y2="30" stroke="#f5f5f4" strokeWidth="1" />
              <line x1="40" y1="100" x2="460" y2="100" stroke="#f5f5f4" strokeWidth="1" />
              <line x1="40" y1="170" x2="460" y2="170" stroke="#e7e5e4" strokeWidth="1.5" />
              
              {/* Area Under Path */}
              {areaPathD && <path d={areaPathD} fill="url(#salesGrad)" />}
              
              {/* Line path */}
              {linePathD && <path d={linePathD} fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />}
              
              {/* Data points */}
              {linePoints.map((p, idx) => (
                <g key={idx} className="group">
                  <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#78350f" strokeWidth="2.5" />
                  {/* Tooltip value */}
                  <text
                    x={p.x}
                    y={p.y - 12}
                    textAnchor="middle"
                    className="text-[10px] font-bold text-amber-900 hidden group-hover:block pointer-events-none"
                  >
                    ₹{dailyAmounts[idx]}
                  </text>
                </g>
              ))}

              {/* X Axis Labels */}
              {dailyDates.map((date, idx) => (
                <text
                  key={idx}
                  x={40 + idx * 70}
                  y="190"
                  textAnchor="middle"
                  className="text-[10px] font-medium text-stone-500"
                >
                  {date}
                </text>
              ))}
            </svg>
          </div>
        </div>

        {/* Categories Distribution Donut Chart */}
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm flex flex-col justify-between min-h-[300px]">
          <div>
            <h3 className="text-base font-bold text-stone-950 flex items-center gap-2">
              <PieChart className="h-4 w-4 text-indigo-600" /> Category Inventory
            </h3>
            <p className="text-xs text-stone-500 mt-1">Product allocation per department.</p>
          </div>

          <div className="flex flex-row items-center gap-6 justify-center py-4">
            <svg width="120" height="120" viewBox="0 0 42 42" className="rotate-[-90deg] shrink-0">
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f5f5f4" strokeWidth="4.2" />
              {donutSlices.map((slice, idx) => (
                <circle
                  key={idx}
                  cx="21"
                  cy="21"
                  r="15.915"
                  fill="transparent"
                  className={slice.color}
                  strokeWidth="4.2"
                  strokeDasharray={slice.strokeDash}
                  strokeDashoffset={slice.strokeOffset}
                />
              ))}
              <circle cx="21" cy="21" r="12" fill="#ffffff" />
            </svg>

            {/* Legend */}
            <div className="space-y-2 flex flex-col justify-center">
              {donutSlices.map((slice, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${slice.bgColor} shrink-0`} />
                  <div className="text-[11px] font-semibold text-stone-800">
                    {slice.name} <span className="text-stone-400">({slice.percent}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Fulfillment Distribution Column Chart */}
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-3 flex flex-col justify-between min-h-[260px]">
          <div>
            <h3 className="text-base font-bold text-stone-950 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-rose-600" /> Fulfillment Funnel
            </h3>
            <p className="text-xs text-stone-500 mt-1">Breakdown of orders processing states.</p>
          </div>

          <div className="grid grid-cols-4 gap-4 items-end h-32 mt-6 max-w-2xl mx-auto w-full">
            {statusLabels.map((label, idx) => {
              const val = statusValues[idx];
              const heightPercent = (val / maxStatusValue) * 100;
              const barColors = ["bg-yellow-500", "bg-blue-500", "bg-green-500", "bg-red-500"];
              const ringColors = ["ring-yellow-500/30", "ring-blue-500/30", "ring-green-500/30", "ring-red-500/30"];

              return (
                <div key={label} className="flex flex-col items-center gap-2 group h-full justify-end">
                  <span className="text-[10px] font-bold text-stone-900 opacity-0 group-hover:opacity-100 transition-opacity">
                    {val} orders
                  </span>
                  
                  <div
                    style={{ height: `${Math.max(10, heightPercent)}%` }}
                    className={`w-full max-w-[60px] rounded-t-lg ${barColors[idx]} ring-4 ${ringColors[idx]} transition-all duration-500`}
                  />
                  
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider text-center select-none mt-1">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Recent Orders Table */}
      <div className="rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 className="text-lg font-bold text-stone-900">Recent Transactions</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-amber-900 hover:text-amber-950 hover:underline">
            View All Orders
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-stone-600">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4 font-semibold">Order ID</th>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold text-right">Amount</th>
                <th className="px-6 py-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 bg-white">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-stone-500">
                    No recent orders found.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order._id} className="transition-colors hover:bg-stone-50/50">
                    <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-stone-900">
                      #{order._id.toUpperCase()}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-stone-950">{order.customerName}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {new Date(order.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short"
                      })}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-stone-900">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                        order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {order.status}
                      </span>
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
