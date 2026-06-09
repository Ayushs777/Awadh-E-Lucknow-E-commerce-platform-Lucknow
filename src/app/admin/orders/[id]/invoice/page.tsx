"use client";

import { useState, useEffect, useRef } from "react";
import { getOrderForInvoice } from "@/app/admin/actions";
import { Printer, Download, ArrowLeft } from "lucide-react";
import Link from "next/link";

import React from "react";

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = React.use(params);
  const [data, setData] = useState<{ order: any; store: any } | null>(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const result = await getOrderForInvoice(resolvedParams.id);
        setData(result);
      } catch (e) {
        console.error("Failed to load invoice", e);
      } finally {
        setLoading(false);
      }
    })();
  }, [resolvedParams.id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-stone-500 text-sm font-medium animate-pulse">Loading invoice...</div>
      </div>
    );
  }

  if (!data || !data.order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center space-y-3">
          <p className="text-stone-600 font-medium">Order not found.</p>
          <Link href="/admin/orders" className="text-amber-900 underline text-sm">
            ← Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const { order, store } = data;

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

  const invoiceNumber = order.invoiceNumber || `INV-${order._id.slice(-6).toUpperCase()}`;
  const subtotal = (order.items || []).reduce((s: number, i: any) => s + i.price * i.quantity, 0);
  const discount = order.discountAmount || 0;
  const shippingCharge = store.shippingCharge || 0;
  const freeShippingThreshold = store.freeShippingThreshold || 999;
  const shippingFee = subtotal >= freeShippingThreshold ? 0 : shippingCharge;

  return (
    <>
      {/* Print Controls - hidden in print */}
      <div className="no-print fixed top-0 left-0 right-0 z-50 bg-white border-b border-stone-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <Link
          href="/admin/orders"
          className="flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer shadow-sm"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Invoice Document */}
      <div className="no-print min-h-screen bg-stone-100 pt-20 pb-12 px-4 flex justify-center">
        <InvoiceDocument
          order={order}
          store={store}
          invoiceNumber={invoiceNumber}
          subtotal={subtotal}
          discount={discount}
          shippingFee={shippingFee}
          formatCurrency={formatCurrency}
          printRef={printRef}
        />
      </div>

      {/* Print-only version */}
      <div className="print-only">
        <InvoiceDocument
          order={order}
          store={store}
          invoiceNumber={invoiceNumber}
          subtotal={subtotal}
          discount={discount}
          shippingFee={shippingFee}
          formatCurrency={formatCurrency}
        />
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white !important; }
        }
        @media screen {
          .print-only { display: none !important; }
        }
      `}</style>
    </>
  );
}

function InvoiceDocument({
  order,
  store,
  invoiceNumber,
  subtotal,
  discount,
  shippingFee,
  formatCurrency,
  printRef,
}: {
  order: any;
  store: any;
  invoiceNumber: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  formatCurrency: (n: number) => string;
  printRef?: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={printRef}
      style={{ width: "794px", minHeight: "1123px", background: "white" }}
      className="shadow-xl p-12 font-sans text-stone-800"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-10">
        <div>
          {store.logoUrl ? (
            <img src={store.logoUrl} alt={store.storeName} className="h-12 mb-3 object-contain" />
          ) : (
            <div className="text-2xl font-extrabold tracking-tight text-stone-900 mb-1">
              {store.storeName || "Aura-e-Awadh"}
            </div>
          )}
          <p className="text-sm text-stone-500">{store.address || "India"}</p>
          <p className="text-sm text-stone-500">{store.supportEmail || ""}</p>
          <p className="text-sm text-stone-500">{store.phone || ""}</p>
          {store.gstNumber && (
            <p className="text-xs text-stone-400 mt-1">GSTIN: {store.gstNumber}</p>
          )}
        </div>
        <div className="text-right">
          <div className="text-4xl font-black text-stone-100 tracking-widest uppercase mb-2">INVOICE</div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-end gap-4">
              <span className="text-stone-500 font-medium">Invoice No:</span>
              <span className="font-bold text-stone-900">{invoiceNumber}</span>
            </div>
            <div className="flex justify-end gap-4">
              <span className="text-stone-500 font-medium">Order ID:</span>
              <span className="font-mono font-bold text-stone-700">#{order._id.slice(-8).toUpperCase()}</span>
            </div>
            <div className="flex justify-end gap-4">
              <span className="text-stone-500 font-medium">Date:</span>
              <span className="text-stone-700">{new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
            </div>
            <div className="flex justify-end gap-4 mt-2">
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                order.status === "Delivered" ? "bg-green-100 text-green-800" :
                order.status === "Shipped" ? "bg-blue-100 text-blue-800" :
                order.status === "Cancelled" ? "bg-red-100 text-red-800" :
                "bg-yellow-100 text-yellow-800"
              }`}>
                {order.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal line */}
      <div className="border-t-2 border-stone-900 mb-8" />

      {/* Bill To & Ship To */}
      <div className="grid grid-cols-2 gap-8 mb-10">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Bill To</div>
          <div className="text-base font-bold text-stone-900">{order.customerName}</div>
          <div className="text-sm text-stone-600">{order.customerEmail}</div>
          <div className="text-sm text-stone-600">{order.customerPhone}</div>
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Ship To</div>
          <div className="text-sm text-stone-700 leading-relaxed">
            {order.shippingAddress}<br />
            {order.city} - {order.pinCode}
          </div>
          {order.trackingId && (
            <div className="mt-2">
              <span className="text-xs text-stone-400">Tracking ID: </span>
              <span className="text-xs font-mono font-bold text-stone-700">{order.trackingId}</span>
            </div>
          )}
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full mb-8 text-sm">
        <thead>
          <tr className="bg-stone-900 text-white text-[11px] uppercase tracking-wider">
            <th className="px-4 py-3 text-left font-semibold rounded-tl-lg">#</th>
            <th className="px-4 py-3 text-left font-semibold">Product Details</th>
            <th className="px-4 py-3 text-center font-semibold">Qty</th>
            <th className="px-4 py-3 text-right font-semibold">Unit Price</th>
            <th className="px-4 py-3 text-center font-semibold">GST %</th>
            <th className="px-4 py-3 text-right font-semibold">GST Amt</th>
            <th className="px-4 py-3 text-right font-semibold rounded-tr-lg">Total</th>
          </tr>
        </thead>
        <tbody>
          {(order.items || []).map((item: any, idx: number) => {
            const gstRate = item.gstRate || 12;
            const itemTotal = item.price * item.quantity;
            const gstAmt = itemTotal * (gstRate / (100 + gstRate));
            return (
              <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-stone-50"}>
                <td className="px-4 py-3 text-stone-500">{idx + 1}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-stone-900">{item.name}</div>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-stone-500 mt-0.5">
                    {item.variantSku && <span className="font-mono">SKU: {item.variantSku}</span>}
                    {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                    {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-center font-semibold text-stone-900">{item.quantity}</td>
                <td className="px-4 py-3 text-right text-stone-700">{formatCurrency(item.price)}</td>
                <td className="px-4 py-3 text-center text-stone-600">{gstRate}%</td>
                <td className="px-4 py-3 text-right text-stone-600">{formatCurrency(gstAmt)}</td>
                <td className="px-4 py-3 text-right font-bold text-stone-900">{formatCurrency(itemTotal)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals */}
      {(() => {
        const totalGst = (order.items || []).reduce((sum: number, item: any) => {
          const rate = item.gstRate || 12;
          const itemTotal = item.price * item.quantity;
          return sum + itemTotal * (rate / (100 + rate));
        }, 0);
        const baseSubtotal = subtotal - totalGst;
        const cgst = totalGst / 2;
        const sgst = totalGst / 2;

        return (
          <div className="flex justify-end mb-10">
            <div className="w-72 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Base Subtotal:</span>
                <span className="font-medium text-stone-900">{formatCurrency(baseSubtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-500 border-l border-stone-200 pl-3">
                <span>CGST (Central Tax):</span>
                <span>{formatCurrency(cgst)}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-500 border-l border-stone-200 pl-3">
                <span>SGST (State Tax):</span>
                <span>{formatCurrency(sgst)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Discount ({order.couponCode || "Coupon"}):</span>
                  <span className="font-semibold">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-stone-500">Shipping:</span>
                <span className={`font-medium ${shippingFee === 0 ? "text-green-700" : "text-stone-900"}`}>
                  {shippingFee === 0 ? "FREE" : formatCurrency(shippingFee)}
                </span>
              </div>
              <div className="border-t-2 border-stone-900 pt-2 flex justify-between text-base font-black text-stone-900">
                <span>TOTAL:</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Payment Info */}
      <div className="bg-stone-50 rounded-xl p-5 mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-3">Payment Information</div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-stone-500 mb-0.5">Method</div>
            <div className="font-semibold text-stone-900">{order.paymentMethod}</div>
          </div>
          <div>
            <div className="text-stone-500 mb-0.5">Payment ID</div>
            <div className="font-mono text-xs text-stone-700">{order.paymentId || "N/A"}</div>
          </div>
          <div>
            <div className="text-stone-500 mb-0.5">Status</div>
            <div className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold ${
              order.status === "Delivered" ? "bg-green-100 text-green-800" :
              order.status === "Shipped" ? "bg-blue-100 text-blue-800" :
              order.status === "Cancelled" ? "bg-red-100 text-red-800" :
              "bg-yellow-100 text-yellow-800"
            }`}>
              {order.status}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-stone-200 pt-6 text-center space-y-1">
        <p className="text-sm font-semibold text-stone-900">Thank you for shopping with {store.storeName || "us"}!</p>
        <p className="text-xs text-stone-400">For any queries, please contact us at {store.supportEmail || "support@store.com"}</p>
        {store.address && <p className="text-xs text-stone-400">{store.address}</p>}
      </div>
    </div>
  );
}
