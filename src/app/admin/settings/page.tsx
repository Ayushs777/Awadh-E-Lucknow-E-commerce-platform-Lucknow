"use client";

import { useState, useEffect } from "react";
import { Save, Store, Mail, Phone, MapPin, CreditCard, Truck, FileText, Receipt } from "lucide-react";
import toast from "react-hot-toast";
import { getStoreSettings, saveStoreSettings } from "@/app/admin/actions";

interface SettingsData {
  storeName: string;
  supportEmail: string;
  currency: string;
  phone: string;
  address: string;
  logoUrl: string;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  gstNumber: string;
  freeShippingThreshold: number;
  shippingCharge: number;
  defaultGstRate: 0 | 5 | 12 | 18;
}

const defaultSettings: SettingsData = {
  storeName: "Aura-e-Awadh",
  supportEmail: "support@auraeawadh.in",
  currency: "INR (₹)",
  phone: "",
  address: "",
  logoUrl: "",
  razorpayKeyId: "",
  razorpayKeySecret: "",
  gstNumber: "",
  freeShippingThreshold: 999,
  shippingCharge: 99,
  defaultGstRate: 12,
};

function SectionCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 border-b border-stone-200 px-6 py-4">
        <span className="text-stone-500">{icon}</span>
        <h2 className="text-base font-semibold text-stone-900">{title}</h2>
      </div>
      <div className="p-6 flex flex-col gap-5">{children}</div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-stone-700">{label}</label>
      {children}
      {hint && <p className="text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getStoreSettings();
        setSettings({
          storeName: data.storeName || defaultSettings.storeName,
          supportEmail: data.supportEmail || defaultSettings.supportEmail,
          currency: data.currency || defaultSettings.currency,
          phone: data.phone || "",
          address: data.address || "",
          logoUrl: data.logoUrl || "",
          razorpayKeyId: data.razorpayKeyId || "",
          razorpayKeySecret: data.razorpayKeySecret || "",
          gstNumber: data.gstNumber || "",
          freeShippingThreshold: data.freeShippingThreshold ?? 999,
          shippingCharge: data.shippingCharge ?? 99,
          defaultGstRate: data.defaultGstRate ?? 12,
        });
      } catch (e) {
        console.error("Failed to load settings", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const set = (key: keyof SettingsData, value: string | number) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveStoreSettings(settings);
      toast.success("Settings saved successfully!");
    } catch (e) {
      console.error("Failed to save settings", e);
      toast.error("Failed to save settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "h-10 w-full rounded-md border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 outline-none focus:border-amber-900 focus:ring-2 focus:ring-amber-900/10 transition-all";
  const selectClass =
    "h-10 w-full rounded-md border border-stone-200 bg-stone-50 px-3 text-sm text-stone-900 outline-none focus:border-amber-900 focus:ring-2 focus:ring-amber-900/10 transition-all";

  if (loading) {
    return (
      <div className="flex flex-col gap-4 max-w-4xl animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 rounded-xl bg-stone-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Store Settings</h1>
        <p className="text-stone-500 mt-1">Configure your store&apos;s global settings, payment gateway, and shipping rules.</p>
      </div>

      {/* General Info */}
      <SectionCard title="General Information" icon={<Store className="h-4 w-4" />}>
        <Field label="Store Name" hint="Displayed in the header and customer emails.">
          <input
            type="text"
            value={settings.storeName}
            onChange={(e) => set("storeName", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Store Currency">
          <select
            value={settings.currency}
            onChange={(e) => set("currency", e.target.value)}
            className={selectClass}
          >
            <option value="INR (₹)">INR (₹)</option>
            <option value="USD ($)">USD ($)</option>
            <option value="EUR (€)">EUR (€)</option>
            <option value="GBP (£)">GBP (£)</option>
          </select>
        </Field>
        <Field label="GST Number" hint="Printed on customer invoices.">
          <input
            type="text"
            placeholder="e.g. 22AAAAA0000A1Z5"
            value={settings.gstNumber}
            onChange={(e) => set("gstNumber", e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Default GST Rate (%)" hint="Applied to products that do not specify a tax rate.">
          <select
            value={settings.defaultGstRate}
            onChange={(e) => set("defaultGstRate", Number(e.target.value))}
            className={selectClass}
          >
            <option value="0">0% (GST Exempted)</option>
            <option value="5">5% (GST)</option>
            <option value="12">12% (GST)</option>
            <option value="18">18% (GST)</option>
          </select>
        </Field>
        <Field label="Logo URL" hint="Paste a direct image URL for your store logo.">
          <input
            type="url"
            placeholder="https://..."
            value={settings.logoUrl}
            onChange={(e) => set("logoUrl", e.target.value)}
            className={inputClass}
          />
        </Field>
      </SectionCard>

      {/* Contact */}
      <SectionCard title="Contact Information" icon={<Mail className="h-4 w-4" />}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Support Email">
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => set("supportEmail", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Phone Number">
            <div className="relative">
              <Phone className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={settings.phone}
                onChange={(e) => set("phone", e.target.value)}
                className={`${inputClass} pl-9`}
              />
            </div>
          </Field>
        </div>
        <Field label="Store Address" hint="Used on invoices and legal documents.">
          <div className="relative">
            <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              placeholder="123 Main Street, City, State - 226001"
              value={settings.address}
              onChange={(e) => set("address", e.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>
        </Field>
      </SectionCard>

      {/* Razorpay */}
      <SectionCard title="Payment Gateway (Razorpay)" icon={<CreditCard className="h-4 w-4" />}>
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
          <strong>Note:</strong> Your Razorpay credentials are encrypted and stored securely. They are never exposed to the frontend.
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Razorpay Key ID" hint="Starts with rzp_live_ or rzp_test_">
            <input
              type="text"
              placeholder="rzp_live_..."
              value={settings.razorpayKeyId}
              onChange={(e) => set("razorpayKeyId", e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Razorpay Key Secret" hint="Keep this secret. Never share publicly.">
            <input
              type="password"
              placeholder="••••••••••••••••"
              value={settings.razorpayKeySecret}
              onChange={(e) => set("razorpayKeySecret", e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
      </SectionCard>

      {/* Shipping */}
      <SectionCard title="Shipping Configuration" icon={<Truck className="h-4 w-4" />}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Free Shipping Threshold (₹)" hint="Orders above this amount get free shipping.">
            <input
              type="number"
              min={0}
              value={settings.freeShippingThreshold}
              onChange={(e) => set("freeShippingThreshold", Number(e.target.value))}
              className={inputClass}
            />
          </Field>
          <Field label="Flat Shipping Charge (₹)" hint="Applied when order total is below threshold.">
            <input
              type="number"
              min={0}
              value={settings.shippingCharge}
              onChange={(e) => set("shippingCharge", Number(e.target.value))}
              className={inputClass}
            />
          </Field>
        </div>
      </SectionCard>

      {/* Save Button */}
      <div className="flex justify-end pb-8">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 rounded-lg bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          <Save className="h-4 w-4" />
          {isSaving ? "Saving..." : "Save All Changes"}
        </button>
      </div>
    </div>
  );
}
