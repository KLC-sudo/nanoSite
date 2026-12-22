"use client";

import { useEffect, useState } from "react";
import { Save, Plus, Trash2, Loader2 } from "lucide-react";

type Promo = {
  code: string;
  discountPercent: number | null;
  discountFixed: number | null;
  validTo: string;
  maxUses: number | null;
  currentUses: number;
  active: boolean;
};

const EMPTY: Promo = {
  code: "",
  discountPercent: 10,
  discountFixed: null,
  validTo: "",
  maxUses: null,
  currentUses: 0,
  active: true,
};

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [editing, setEditing] = useState<Promo>({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/promos", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setPromos(data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!editing.code) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/promos", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`Promo code "${editing.code}" saved!`);
        setEditing({ ...EMPTY });
        // Reload list
        const listRes = await fetch("/api/admin/promos", { credentials: "include" });
        const listData = await listRes.json();
        setPromos(listData || []);
      } else {
        setMessage(data.error || "Failed to save");
      }
    } catch {
      setMessage("Error saving promo code");
    }
    setSaving(false);
    setTimeout(() => setMessage(""), 3000);
  };

  const deletePromo = async (code: string) => {
    if (!confirm(`Delete promo code "${code}"?`)) return;
    try {
      await fetch("/api/admin/promos", {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      setPromos((prev) => prev.filter((p) => p.code !== code));
    } catch {}
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Promo Codes</h1>

      {message && (
        <div className="mb-6 px-4 py-3 bg-brand-50 text-brand-700 text-sm rounded-xl">{message}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Create / Edit Promo Code</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Code</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm uppercase"
              value={editing.code}
              onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Discount %</label>
            <input
              type="number"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
              value={editing.discountPercent || ""}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  discountPercent: e.target.value ? Number(e.target.value) : null,
                  discountFixed: null,
                })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Valid Until</label>
            <input
              type="date"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
              value={editing.validTo?.slice(0, 10) || ""}
              onChange={(e) => setEditing({ ...editing, validTo: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Max Uses</label>
            <input
              type="number"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
              value={editing.maxUses || ""}
              onChange={(e) => setEditing({ ...editing, maxUses: e.target.value ? Number(e.target.value) : null })}
              placeholder="Unlimited"
            />
          </div>
        </div>
        <button
          onClick={save}
          disabled={saving || !editing.code}
          className="mt-4 inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving..." : "Save Promo"}
        </button>
        {editing.code && (
          <button
            onClick={() => setEditing({ ...EMPTY })}
            className="ml-3 text-sm text-gray-400 font-medium hover:text-gray-600 px-4 py-2.5"
          >
            Cancel
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : promos.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400">
          No promo codes yet. Create one above.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-50">
                <th className="px-5 py-3 font-medium">Code</th>
                <th className="px-5 py-3 font-medium">Discount</th>
                <th className="px-5 py-3 font-medium">Valid Until</th>
                <th className="px-5 py-3 font-medium">Uses</th>
                <th className="px-5 py-3 font-medium">Active</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {promos.map((promo) => (
                <tr key={promo.code} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-5 py-3 font-bold text-gray-800">{promo.code}</td>
                  <td className="px-5 py-3 text-gray-600">
                    {promo.discountPercent ? `${promo.discountPercent}%` : promo.discountFixed ? `AED ${promo.discountFixed}` : "-"}
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {promo.validTo ? new Date(promo.validTo).toLocaleDateString("en-AE") : "No expiry"}
                  </td>
                  <td className="px-5 py-3 text-gray-500">
                    {promo.currentUses}{promo.maxUses ? ` / ${promo.maxUses}` : ""}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-semibold ${promo.active ? "text-emerald-600" : "text-red-500"}`}>
                      {promo.active ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => deletePromo(promo.code)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}