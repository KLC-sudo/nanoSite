"use client";

import { useEffect, useState } from "react";
import { Save, Plus, Image as ImageIcon } from "lucide-react";

type ServiceItem = {
  key: string;
  nameEn: string;
  nameAr: string;
  icon: string;
  basePrice: number;
  unitEn: string;
  unitAr: string;
  descriptionEn?: string;
  descriptionAr?: string;
  shortDescEn?: string;
  shortDescAr?: string;
  imageUrl?: string;
  sortOrder: number;
  active: boolean;
};

const EMPTY: ServiceItem = {
  key: "", nameEn: "", nameAr: "", icon: "lucide:star", basePrice: 0,
  unitEn: "", unitAr: "", descriptionEn: "", descriptionAr: "",
  shortDescEn: "", shortDescAr: "", imageUrl: "",
  sortOrder: 0, active: true,
};

export default function AdminServicesPage() {
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/services", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setItems(data))
      .catch(() => {});
  }, []);

  const handleImageUpload = async (file: File | null) => {
    if (!file || !editing) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData, credentials: "include" });
      const data = await res.json();
      if (data.success) setEditing({ ...editing, imageUrl: data.url });
    } catch {}
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (data.success) {
        setItems((prev) => {
          const idx = prev.findIndex((i) => i.key === editing.key);
          if (idx >= 0) { const u = [...prev]; u[idx] = editing; return u; }
          return [...prev, editing];
        });
        setEditing(null);
      }
    } catch {}
    setSaving(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Service Items</h1>
        <button onClick={() => setEditing({ ...EMPTY })} className="inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors">
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      {editing && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">{editing.key ? `Edit: ${editing.nameEn}` : "New Service"}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Key (unique)</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.key} onChange={(e) => setEditing({ ...editing, key: e.target.value })} disabled={!!editing.key} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Name (EN)</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.nameEn} onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Name (AR)</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.nameAr} onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Short Desc (EN) — for showcase</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.shortDescEn || ""} onChange={(e) => setEditing({ ...editing, shortDescEn: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Short Desc (AR)</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.shortDescAr || ""} onChange={(e) => setEditing({ ...editing, shortDescAr: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Full Desc (EN)</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.descriptionEn || ""} onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Full Desc (AR)</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.descriptionAr || ""} onChange={(e) => setEditing({ ...editing, descriptionAr: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Price (AED)</label>
              <input type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.basePrice} onChange={(e) => setEditing({ ...editing, basePrice: Number(e.target.value) })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Unit (EN)</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.unitEn} onChange={(e) => setEditing({ ...editing, unitEn: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Unit (AR)</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.unitAr} onChange={(e) => setEditing({ ...editing, unitAr: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Icon</label>
              <input className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.icon} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Sort Order</label>
              <input type="number" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.sortOrder} onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="rounded border-gray-300 text-brand-500" />
                Active
              </label>
            </div>
          </div>

          {/* Image upload */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <label className="block text-xs font-medium text-gray-500 mb-2">Showcase Image</label>
            <div className="flex items-center gap-3">
              <input type="text" className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm" value={editing.imageUrl || ""} onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })} placeholder="URL or /uploads/..." />
              <label className="px-3 py-2 bg-gray-100 text-gray-600 text-sm rounded-xl cursor-pointer hover:bg-gray-200 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap">
                <ImageIcon className="w-3.5 h-3.5" /> Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0] ?? null)} />
              </label>
            </div>
            {editing.imageUrl && (
              <img src={editing.imageUrl} alt="Preview" className="mt-3 h-28 w-full max-w-xs rounded-lg border border-gray-200 object-cover" />
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save"}
            </button>
            <button onClick={() => setEditing(null)} className="text-sm text-gray-400 font-medium hover:text-gray-600 px-4 py-2.5">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-50">
              <th className="px-5 py-3 font-medium">Image</th>
              <th className="px-5 py-3 font-medium">Item</th>
              <th className="px-5 py-3 font-medium">Price</th>
              <th className="px-5 py-3 font-medium">Unit</th>
              <th className="px-5 py-3 font-medium">Order</th>
              <th className="px-5 py-3 font-medium">Active</th>
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.key} className="border-b border-gray-50 hover:bg-gray-50/50">
                <td className="px-5 py-3">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt="" className="w-12 h-9 rounded-lg border border-gray-100 object-cover" />
                  ) : (
                    <div className="w-12 h-9 rounded-lg bg-gray-100 flex items-center justify-center text-gray-300 text-xs">-</div>
                  )}
                </td>
                <td className="px-5 py-3">
                  <p className="font-medium text-gray-800">{item.nameEn}</p>
                  <p className="text-xs text-gray-400">{item.nameAr} · {item.key}</p>
                </td>
                <td className="px-5 py-3 font-medium text-gray-800">AED {item.basePrice}</td>
                <td className="px-5 py-3 text-gray-500">{item.unitEn}</td>
                <td className="px-5 py-3 text-gray-500">{item.sortOrder}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs font-semibold ${item.active ? "text-emerald-600" : "text-red-500"}`}>{item.active ? "Yes" : "No"}</span>
                </td>
                <td className="px-5 py-3">
                  <button onClick={() => setEditing(item)} className="text-brand-500 text-xs font-semibold hover:text-brand-600">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}