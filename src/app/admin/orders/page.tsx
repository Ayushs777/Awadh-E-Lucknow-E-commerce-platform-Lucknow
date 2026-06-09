"use client";

import {
  getOrders,
  updateOrderStatus,
  deleteOrder,
  updateOrderTracking,
  cancelOrder,
  approveReturn,
  exportOrdersCSV,
} from "@/app/admin/actions";
import {
  Search,
  Trash2,
  X,
  Eye,
  Download,
  Truck,
  XCircle,
  RotateCcw,
  FileText,
  Filter,
} from "lucide-react";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-yellow-100 text-yellow-800",
  Paid: "bg-blue-100 text-blue-800",
  Shipped: "bg-indigo-100 text-indigo-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
  "Return Requested": "bg-orange-100 text-orange-800",
  Returned: "bg-purple-100 text-purple-800",
};

const STATUS_OPTIONS = ["Pending", "Paid", "Shipped", "Delivered", "Cancelled", "Return Requested", "Returned"];

function downloadCSV(headers: string[], rows: any[][], filename: string) {
  const escape = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csvRows = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))];
  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [trackingInput, setTrackingInput] = useState("");
  const [cancelReasonInput, setCancelReasonInput] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const loadOrders = async () => {
    try {
      const data = await getOrders();
      setOrders(data);
    } catch (e) {
      console.error("Failed to load orders", e);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (selectedOrder) {
      setTrackingInput(selectedOrder.trackingId || "");
      setCancelReasonInput("");
    }
  }, [selectedOrder]);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status } : o)));
      if (selectedOrder?._id === id) setSelectedOrder((prev: any) => ({ ...prev, status }));
      await updateOrderStatus(id, status);
      toast.success("Order status updated!");
    } catch (e) {
      toast.error("Failed to update status");
      loadOrders();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this order permanently?")) return;
    const t = toast.loading("Deleting...");
    try {
      await deleteOrder(id);
      toast.success("Order deleted.", { id: t });
      setSelectedOrder(null);
      loadOrders();
    } catch (e) {
      toast.error("Failed to delete order", { id: t });
    }
  };

  const handleSaveTracking = async () => {
    if (!selectedOrder) return;
    const t = toast.loading("Saving tracking ID...");
    try {
      await updateOrderTracking(selectedOrder._id, trackingInput);
      setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? { ...o, trackingId: trackingInput } : o)));
      setSelectedOrder((prev: any) => ({ ...prev, trackingId: trackingInput }));
      toast.success("Tracking ID saved!", { id: t });
    } catch {
      toast.error("Failed to save tracking", { id: t });
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder || !cancelReasonInput.trim()) return;
    const t = toast.loading("Cancelling order...");
    try {
      await cancelOrder(selectedOrder._id, cancelReasonInput.trim());
      setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? { ...o, status: "Cancelled" } : o)));
      setSelectedOrder((prev: any) => ({ ...prev, status: "Cancelled", cancelReason: cancelReasonInput.trim() }));
      toast.success("Order cancelled.", { id: t });
      setShowCancelModal(false);
    } catch {
      toast.error("Failed to cancel order", { id: t });
    }
  };

  const handleApproveReturn = async () => {
    if (!selectedOrder) return;
    const t = toast.loading("Approving return...");
    try {
      await approveReturn(selectedOrder._id);
      setOrders((prev) => prev.map((o) => (o._id === selectedOrder._id ? { ...o, status: "Returned" } : o)));
      setSelectedOrder((prev: any) => ({ ...prev, status: "Returned" }));
      toast.success("Return approved!", { id: t });
    } catch {
      toast.error("Failed to approve return", { id: t });
    }
  };

  const handleExportCSV = async () => {
    setExportLoading(true);
    const t = toast.loading("Generating CSV...");
    try {
      const { headers, rows } = await exportOrdersCSV(
        statusFilter !== "All" ? { status: statusFilter } : undefined
      );
      downloadCSV(headers, rows, `orders-${new Date().toISOString().split("T")[0]}.csv`);
      toast.success("CSV exported!", { id: t });
    } catch {
      toast.error("Export failed", { id: t });
    } finally {
      setExportLoading(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      o._id?.toLowerCase().includes(q) ||
      o.customerName?.toLowerCase().includes(q) ||
      o.customerEmail?.toLowerCase().includes(q) ||
      o.trackingId?.toLowerCase().includes(q);
    const matchStatus = statusFilter === "All" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="flex flex-col gap-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Orders</h1>
          <p className="text-stone-500">Track and manage all customer orders.</p>
        </div>
        <button
          onClick={handleExportCSV}
          disabled={exportLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-colors disabled:opacity-60 shadow-sm cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {exportLoading ? "Exporting..." : "Export CSV"}
        </button>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-stone-200 px-6 py-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search by ID, customer, tracking..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-md border border-stone-200 bg-stone-50 pl-10 pr-4 text-sm outline-none focus:border-stone-400 focus:ring-1 focus:ring-stone-400 text-stone-900"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-stone-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm text-stone-700 outline-none focus:border-stone-400 cursor-pointer"
            >
              <option value="All">All Status</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <span className="text-sm text-stone-500 ml-auto">
            {filteredOrders.length} order{filteredOrders.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-stone-600">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4 font-semibold">Order ID</th>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold text-right">Amount</th>
                <th className="px-6 py-4 font-semibold">Payment</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 bg-white">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-6 py-3">
                      <div className="h-8 rounded bg-stone-100 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-stone-500">No orders found.</td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order._id} className="transition-colors hover:bg-stone-50/50 group">
                    <td className="whitespace-nowrap px-6 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="font-mono text-xs font-bold text-amber-900 hover:text-amber-950 underline decoration-dotted cursor-pointer"
                      >
                        #{order._id.slice(-8).toUpperCase()}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="font-semibold text-stone-900">{order.customerName}</div>
                      <div className="text-xs text-stone-400 mt-0.5">{order.customerEmail}</div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      {new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-stone-900">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        order.paymentMethod === "Razorpay"
                          ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20"
                          : "bg-orange-50 text-orange-700 ring-1 ring-orange-600/20"
                      }`}>
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold outline-none border border-transparent hover:border-stone-200 transition-colors cursor-pointer ${STATUS_COLORS[order.status] || "bg-stone-100 text-stone-700"}`}
                      >
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <Link
                          href={`/admin/orders/${order._id}/invoice`}
                          target="_blank"
                          className="rounded-md p-1.5 text-stone-500 hover:bg-amber-50 hover:text-amber-800 transition-colors"
                          title="Download Invoice"
                        >
                          <FileText className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(order._id)}
                          className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                          title="Delete Order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl rounded-2xl border border-stone-200 bg-white shadow-2xl flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-stone-200 px-6 py-4 shrink-0">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">Order Details</span>
                <h2 className="text-xl font-mono font-bold text-stone-900 mt-1">
                  Order #{selectedOrder._id.slice(-8).toUpperCase()}
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Placed on {new Date(selectedOrder.date).toLocaleString("en-IN")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/orders/${selectedOrder._id}/invoice`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors shadow-sm"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Invoice
                </Link>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-stone-400 hover:text-stone-600 rounded-lg p-1.5 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Customer & Payment Grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-100 bg-stone-50 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">Customer Details</h3>
                  <div className="text-sm space-y-1 text-stone-700">
                    <p><span className="font-medium text-stone-900">Name:</span> {selectedOrder.customerName}</p>
                    <p><span className="font-medium text-stone-900">Email:</span> {selectedOrder.customerEmail}</p>
                    <p><span className="font-medium text-stone-900">Phone:</span> {selectedOrder.customerPhone}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-stone-100 bg-stone-50 p-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">Payment & Fulfilment</h3>
                  <div className="text-sm space-y-1.5 text-stone-700">
                    <p><span className="font-medium text-stone-900">Method:</span> {selectedOrder.paymentMethod}</p>
                    <p>
                      <span className="font-medium text-stone-900">Payment ID:</span>{" "}
                      <span className="font-mono text-xs bg-stone-100 px-1 rounded">{selectedOrder.paymentId || "N/A"}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-stone-900">Status:</span>
                      <select
                        value={selectedOrder.status}
                        onChange={(e) => handleUpdateStatus(selectedOrder._id, e.target.value)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold outline-none cursor-pointer ${STATUS_COLORS[selectedOrder.status] || "bg-stone-100 text-stone-700"}`}
                      >
                        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-stone-100 bg-stone-50 p-4 space-y-2 sm:col-span-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">Shipping Address</h3>
                  <p className="text-sm text-stone-700">
                    {selectedOrder.shippingAddress}, {selectedOrder.city} - <strong>{selectedOrder.pinCode}</strong>
                  </p>
                </div>
              </div>

              {/* Tracking ID */}
              <div className="rounded-xl border border-stone-100 bg-stone-50 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5" /> Shipment Tracking
                </h3>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter tracking ID..."
                    value={trackingInput}
                    onChange={(e) => setTrackingInput(e.target.value)}
                    className="flex-1 h-9 rounded-md border border-stone-200 bg-white px-3 text-sm outline-none focus:border-amber-900 focus:ring-2 focus:ring-amber-900/10"
                  />
                  <button
                    onClick={handleSaveTracking}
                    className="h-9 px-4 rounded-md bg-stone-900 text-white text-sm font-semibold hover:bg-stone-800 transition-colors cursor-pointer"
                  >
                    Save
                  </button>
                </div>
                {selectedOrder.trackingId && (
                  <p className="text-xs text-stone-500">
                    Current: <span className="font-mono font-bold text-stone-800">{selectedOrder.trackingId}</span>
                  </p>
                )}
              </div>

              {/* Cancel Reason (if cancelled) */}
              {selectedOrder.cancelReason && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-red-700 mb-1">Cancellation Reason</h3>
                  <p className="text-sm text-red-700">{selectedOrder.cancelReason}</p>
                </div>
              )}

              {/* Items */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">Items Ordered</h3>
                <div className="divide-y divide-stone-100 border border-stone-100 rounded-xl overflow-hidden bg-white">
                  {selectedOrder.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex gap-4 p-4 items-center justify-between hover:bg-stone-50 transition-colors">
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img src={item.image} alt={item.name} className="h-14 w-12 rounded-lg object-cover border border-stone-200 shrink-0" />
                        )}
                        <div>
                          <h4 className="text-sm font-semibold text-stone-900">{item.name}</h4>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {item.selectedSize && (
                              <span className="text-[11px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">Size: {item.selectedSize}</span>
                            )}
                            {item.selectedColor && (
                              <span className="text-[11px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">Color: {item.selectedColor}</span>
                            )}
                            {item.variantSku && (
                              <span className="text-[11px] font-mono text-stone-400">SKU: {item.variantSku}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold text-stone-900">{formatCurrency(item.price * item.quantity)}</div>
                        <div className="text-xs text-stone-400">{formatCurrency(item.price)} × {item.quantity}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="rounded-xl border border-stone-100 bg-stone-50 p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Subtotal:</span>
                  <span className="font-medium text-stone-900">
                    {formatCurrency(selectedOrder.items.reduce((s: number, i: any) => s + i.price * i.quantity, 0))}
                  </span>
                </div>
                {selectedOrder.couponCode && (
                  <div className="flex justify-between text-sm text-green-700">
                    <span>Coupon ({selectedOrder.couponCode}):</span>
                    <span className="font-semibold">-{formatCurrency(selectedOrder.discountAmount || 0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold border-t border-stone-200 pt-2.5 text-stone-950">
                  <span>Grand Total:</span>
                  <span>{formatCurrency(selectedOrder.total)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedOrder.status !== "Cancelled" && selectedOrder.status !== "Returned" && (
                <div className="flex gap-3 flex-wrap">
                  {selectedOrder.status === "Return Requested" && (
                    <button
                      onClick={handleApproveReturn}
                      className="flex items-center gap-2 rounded-lg bg-purple-600 text-white px-4 py-2 text-sm font-semibold hover:bg-purple-700 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Approve Return
                    </button>
                  )}
                  <button
                    onClick={() => setShowCancelModal(true)}
                    className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 text-red-700 px-4 py-2 text-sm font-semibold hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel Order
                  </button>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end px-6 py-4 border-t border-stone-100 shrink-0">
              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg border border-stone-200 bg-white px-5 py-2 text-sm font-semibold hover:bg-stone-50 transition-colors cursor-pointer text-stone-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              Cancel Order
            </h3>
            <p className="text-sm text-stone-500">Please provide a reason for cancelling this order. This will be recorded and may be visible to the customer.</p>
            <textarea
              rows={3}
              placeholder="e.g. Out of stock, Customer requested cancellation..."
              value={cancelReasonInput}
              onChange={(e) => setCancelReasonInput(e.target.value)}
              className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 resize-none"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 rounded-lg border border-stone-200 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Go Back
              </button>
              <button
                onClick={handleCancelOrder}
                disabled={!cancelReasonInput.trim()}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
