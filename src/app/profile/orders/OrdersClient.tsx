"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Package, Clock, CheckCircle, Truck, XCircle, RotateCcw,
  FileText, MapPin, ChevronDown, ChevronUp, Star
} from "lucide-react";
import { requestReturn } from "@/app/admin/actions";
import toast from "react-hot-toast";

const STATUS_STEPS = ["Pending", "Paid", "Shipped", "Delivered"];

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-stone-100 text-stone-700",
  Paid: "bg-amber-100 text-amber-800",
  Shipped: "bg-blue-100 text-blue-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
  "Return Requested": "bg-orange-100 text-orange-800",
  Returned: "bg-purple-100 text-purple-800",
};

function StatusBadge({ status }: { status: string }) {
  const iconMap: Record<string, React.ReactNode> = {
    Pending: <Clock className="h-3.5 w-3.5" />,
    Paid: <CheckCircle className="h-3.5 w-3.5" />,
    Shipped: <Truck className="h-3.5 w-3.5" />,
    Delivered: <CheckCircle className="h-3.5 w-3.5" />,
    Cancelled: <XCircle className="h-3.5 w-3.5" />,
    "Return Requested": <RotateCcw className="h-3.5 w-3.5" />,
    Returned: <RotateCcw className="h-3.5 w-3.5" />,
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[status] || "bg-stone-100 text-stone-700"}`}>
      {iconMap[status]} {status}
    </span>
  );
}

function OrderTimeline({ status }: { status: string }) {
  const currentIndex = STATUS_STEPS.indexOf(status);
  if (["Cancelled", "Return Requested", "Returned"].includes(status)) return null;

  return (
    <div className="flex items-center gap-0 w-full my-4">
      {STATUS_STEPS.map((step, i) => {
        const done = i <= currentIndex;
        const active = i === currentIndex;
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                done ? "border-amber-800 bg-amber-800 text-white" : "border-stone-300 bg-white text-stone-400"
              } ${active ? "ring-2 ring-amber-200" : ""}`}>
                {done ? <CheckCircle className="h-4 w-4" /> : i + 1}
              </div>
              <span className={`text-[10px] font-semibold mt-1 text-center leading-tight ${done ? "text-amber-800" : "text-stone-400"}`}>
                {step}
              </span>
            </div>
            {i < STATUS_STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mb-4 mx-1 ${i < currentIndex ? "bg-amber-800" : "bg-stone-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

interface OrderCardProps {
  order: any;
}

function OrderCard({ order }: OrderCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [returnReason, setReturnReason] = useState("");
  const [returningId, setReturningId] = useState<string | null>(null);

  const handleReturn = async () => {
    if (!returnReason.trim()) return;
    setReturningId(order._id);
    try {
      await requestReturn(order._id, returnReason);
      toast.success("Return request submitted!");
      setShowReturnForm(false);
      setReturnReason("");
    } catch (e: any) {
      toast.error(e.message || "Failed to submit return request.");
    } finally {
      setReturningId(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      {/* Order Header */}
      <div className="flex flex-col gap-4 border-b border-stone-200 bg-stone-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 sm:flex sm:gap-10">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">Order #</dt>
            <dd className="mt-0.5 text-sm font-mono font-bold text-stone-900">
              {order._id.slice(-8).toUpperCase()}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">Date</dt>
            <dd className="mt-0.5 text-sm font-medium text-stone-900">
              {new Date(order.createdAt || order.date).toLocaleDateString("en-IN", {
                day: "numeric", month: "short", year: "numeric"
              })}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">Total</dt>
            <dd className="mt-0.5 text-sm font-bold text-stone-900">₹{order.total?.toLocaleString()}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">Payment</dt>
            <dd className="mt-0.5 text-sm font-medium text-stone-900">{order.paymentMethod}</dd>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          <button
            onClick={() => setExpanded(!expanded)}
            className="rounded-full p-1.5 text-stone-400 hover:bg-stone-200 hover:text-stone-700 transition-colors cursor-pointer"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="px-5 pt-4">
        <OrderTimeline status={order.status} />
      </div>

      {/* Items Preview (first 2 collapsed) */}
      <div className={`divide-y divide-stone-100 px-5 ${expanded ? "" : ""}`}>
        {(expanded ? order.items : order.items.slice(0, 2)).map((item: any, i: number) => (
          <div key={i} className="flex gap-4 py-4">
            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-100">
              {item.image && (
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              )}
            </div>
            <div className="flex flex-1 flex-col justify-center">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-stone-900 leading-snug">{item.name}</h4>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {item.selectedSize && (
                      <span className="text-[11px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">
                        Size: {item.selectedSize}
                      </span>
                    )}
                    {item.selectedColor && (
                      <span className="text-[11px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">
                        Color: {item.selectedColor}
                      </span>
                    )}
                    <span className="text-[11px] text-stone-400">Qty: {item.quantity}</span>
                  </div>
                </div>
                <p className="text-sm font-semibold text-stone-900 shrink-0">
                  ₹{(item.price * item.quantity).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}

        {!expanded && order.items.length > 2 && (
          <button
            onClick={() => setExpanded(true)}
            className="w-full py-3 text-xs font-semibold text-amber-800 hover:text-amber-950 transition-colors cursor-pointer"
          >
            +{order.items.length - 2} more item{order.items.length - 2 > 1 ? "s" : ""} — View all
          </button>
        )}
      </div>

      {/* Footer */}
      {expanded && (
        <div className="border-t border-stone-100 px-5 py-4 space-y-3">
          {/* Address */}
          <div className="flex items-start gap-2 text-sm text-stone-600">
            <MapPin className="h-4 w-4 shrink-0 text-stone-400 mt-0.5" />
            <span>
              <strong className="text-stone-900">Delivery: </strong>
              {order.shippingAddress}, {order.city} – {order.pinCode}
            </span>
          </div>

          {/* Tracking */}
          {order.trackingId && (
            <div className="flex items-center gap-2 text-sm">
              <Truck className="h-4 w-4 text-stone-400" />
              <span className="text-stone-600">Tracking ID:</span>
              <span className="font-mono font-bold text-stone-800">{order.trackingId}</span>
            </div>
          )}

          {/* Coupon */}
          {order.couponCode && (
            <div className="text-sm text-green-700">
              🏷️ Coupon <strong>{order.couponCode}</strong> applied — ₹{order.discountAmount?.toLocaleString()} off
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={`/admin/orders/${order._id}/invoice`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors shadow-sm"
            >
              <FileText className="h-3.5 w-3.5" /> Download Invoice
            </Link>

            {order.status === "Delivered" && !showReturnForm && (
              <button
                onClick={() => setShowReturnForm(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 hover:bg-orange-100 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Request Return
              </button>
            )}

            {order.status === "Delivered" && (
              <Link
                href={`/product/${order.items?.[0]?.slug || ""}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors"
              >
                <Star className="h-3.5 w-3.5" /> Write Review
              </Link>
            )}
          </div>

          {/* Return Form */}
          {showReturnForm && (
            <div className="rounded-xl bg-orange-50 border border-orange-200 p-4 space-y-3">
              <p className="text-sm font-semibold text-orange-800">Why do you want to return this order?</p>
              <textarea
                rows={3}
                placeholder="e.g. Wrong size received, product damaged..."
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-400 resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleReturn}
                  disabled={!returnReason.trim() || returningId === order._id}
                  className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700 disabled:opacity-50 cursor-pointer"
                >
                  {returningId === order._id ? "Submitting..." : "Submit Request"}
                </button>
                <button
                  onClick={() => setShowReturnForm(false)}
                  className="px-4 py-2 rounded-lg border border-stone-200 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Return status */}
          {order.status === "Return Requested" && (
            <div className="rounded-xl bg-orange-50 border border-orange-200 p-3 text-sm text-orange-800">
              <strong>Return request submitted.</strong> Our team will review it within 2-3 business days.
              {order.returnReason && (
                <p className="mt-1 text-orange-700">Reason: {order.returnReason}</p>
              )}
            </div>
          )}

          {order.cancelReason && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800">
              <strong>Cancellation Reason:</strong> {order.cancelReason}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface OrdersClientProps {
  orders: any[];
}

export default function OrdersClient({ orders }: OrdersClientProps) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 py-24 text-center">
        <Package className="h-12 w-12 text-stone-400 mb-4" />
        <h3 className="text-lg font-semibold text-stone-950">No orders placed yet</h3>
        <p className="mt-1 text-sm text-stone-500">
          When you purchase items, they will appear here so you can track them.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center bg-stone-950 px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-amber-900"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {orders.map((order) => (
        <OrderCard key={order._id} order={order} />
      ))}
    </div>
  );
}
