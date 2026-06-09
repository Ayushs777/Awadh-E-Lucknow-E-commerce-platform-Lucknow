"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Star, MapPin, Edit3, X, Check, Home, Briefcase } from "lucide-react";
import {
  getUserAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/app/admin/actions";
import toast from "react-hot-toast";

const LABEL_ICONS: Record<string, React.ReactNode> = {
  Home: <Home className="h-4 w-4" />,
  Office: <Briefcase className="h-4 w-4" />,
  Other: <MapPin className="h-4 w-4" />,
};

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Chandigarh", "Puducherry",
];

const emptyForm = {
  label: "Home",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pinCode: "",
  isDefault: false,
};

interface AddressesClientProps {
  userEmail: string;
}

export default function AddressesClient({ userEmail }: AddressesClientProps) {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const inputClass =
    "w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-800 focus:ring-2 focus:ring-amber-800/10 transition-all";

  const loadAddresses = async () => {
    try {
      const data = await getUserAddresses(userEmail);
      setAddresses(data);
    } catch {
      toast.error("Failed to load addresses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleOpenAdd = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const handleOpenEdit = (addr: any) => {
    setForm({
      label: addr.label || "Home",
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      addressLine1: addr.addressLine1 || "",
      addressLine2: addr.addressLine2 || "",
      city: addr.city || "",
      state: addr.state || "",
      pinCode: addr.pinCode || "",
      isDefault: addr.isDefault || false,
    });
    setEditingId(addr._id);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const t = toast.loading(editingId ? "Updating address..." : "Saving address...");
    try {
      if (editingId) {
        await updateAddress(editingId, userEmail, form);
        toast.success("Address updated!", { id: t });
      } else {
        await createAddress({ ...form, userEmail });
        toast.success("Address saved!", { id: t });
      }
      setShowForm(false);
      setEditingId(null);
      await loadAddresses();
    } catch {
      toast.error("Failed to save address", { id: t });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this address?")) return;
    const t = toast.loading("Deleting...");
    try {
      await deleteAddress(id, userEmail);
      toast.success("Deleted", { id: t });
      await loadAddresses();
    } catch {
      toast.error("Failed to delete", { id: t });
    }
  };

  const handleSetDefault = async (id: string) => {
    const t = toast.loading("Setting as default...");
    try {
      await setDefaultAddress(id, userEmail);
      toast.success("Default address updated!", { id: t });
      await loadAddresses();
    } catch {
      toast.error("Failed", { id: t });
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-950">Saved Addresses</h1>
          <p className="mt-1 text-sm text-stone-600">Manage your delivery addresses for faster checkout.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Address
        </button>
      </div>

      {/* Address Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <h2 className="font-bold text-stone-900">{editingId ? "Edit Address" : "New Address"}</h2>
              <button onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-700 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Label */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 block mb-2">Address Label</label>
                <div className="flex gap-2">
                  {["Home", "Office", "Other"].map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setForm({ ...form, label: l })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all cursor-pointer ${
                        form.label === l
                          ? "border-amber-800 bg-amber-50 text-amber-800"
                          : "border-stone-200 text-stone-600 hover:border-stone-300"
                      }`}
                    >
                      {LABEL_ICONS[l]} {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-600">Full Name*</label>
                  <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your name" className={inputClass} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-600">Phone*</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit number" className={inputClass} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-600">Address Line 1*</label>
                <input required value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} placeholder="House/Flat no., Building, Street" className={inputClass} />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-600">Address Line 2</label>
                <input value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} placeholder="Area, Colony, Landmark (optional)" className={inputClass} />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-600">City*</label>
                  <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" className={inputClass} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-600">State*</label>
                  <select required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={inputClass}>
                    <option value="">Select</option>
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-600">PIN Code*</label>
                  <input required value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} placeholder="6 digits" maxLength={6} className={inputClass} />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  className="h-4 w-4 rounded accent-amber-800"
                />
                <span className="text-sm font-medium text-stone-700">Set as default address</span>
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-stone-900 py-2.5 text-sm font-bold text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer transition-colors"
                >
                  {saving ? "Saving..." : editingId ? "Update Address" : "Save Address"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Address List */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-40 rounded-2xl bg-stone-100 animate-pulse" />
          ))}
        </div>
      ) : addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 py-20 text-center">
          <MapPin className="h-10 w-10 text-stone-400 mb-3" />
          <h3 className="font-semibold text-stone-900">No addresses saved</h3>
          <p className="mt-1 text-sm text-stone-500">Add an address for faster checkout next time.</p>
          <button
            onClick={handleOpenAdd}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add First Address
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className={`relative rounded-2xl border p-5 transition-all ${
                addr.isDefault
                  ? "border-amber-800/30 bg-amber-50/50 shadow-sm"
                  : "border-stone-200 bg-white hover:border-stone-300"
              }`}
            >
              {addr.isDefault && (
                <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-800 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  <Star className="h-3 w-3" /> Default
                </span>
              )}

              <div className="flex items-center gap-2 mb-3">
                <span className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${addr.isDefault ? "text-amber-800" : "text-stone-500"}`}>
                  {LABEL_ICONS[addr.label] || <MapPin className="h-4 w-4" />} {addr.label}
                </span>
              </div>

              <p className="text-sm font-semibold text-stone-900">{addr.fullName}</p>
              <p className="text-sm text-stone-600 mt-0.5">{addr.phone}</p>
              <p className="text-sm text-stone-600 mt-1.5 leading-relaxed">
                {addr.addressLine1}
                {addr.addressLine2 && `, ${addr.addressLine2}`}
                <br />
                {addr.city}, {addr.state} – {addr.pinCode}
              </p>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-stone-100">
                <button
                  onClick={() => handleOpenEdit(addr)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                {!addr.isDefault && (
                  <>
                    <span className="text-stone-200">|</span>
                    <button
                      onClick={() => handleSetDefault(addr._id)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-900 transition-colors cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" /> Set Default
                    </button>
                    <span className="text-stone-200">|</span>
                    <button
                      onClick={() => handleDelete(addr._id)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
