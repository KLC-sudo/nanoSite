"use client";

import { useState } from "react";
import { Save, Plus, Trash2 } from "lucide-react";

type Promo = {
  code: string;
  discountPercent: number | null;
  discountFixed: number | null;
  validTo: string;
  maxUses: number | null;
  active: boolean;
};

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [editing, setEditing] = useState<Promo>({
    code: "",
    discountPercent: 10,
    discountFixed: null,
    validTo: "",
    maxUses: null,
    active: true,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Promo Codes</h1>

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
              onChange={(e) => setEditing({ ...editing, discountPercent: e.target.value ? Number(e.target.value) : null, discountFixed: null })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Valid Until</label>
            <input
              type="date"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
              value={editing.validTo?.slice(0, 10)}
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
        <button className="mt-4 inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors">
          <Save className="w-4 h-4" /> Save Promo
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-400">
        Promos will appear here once saved to the database.
      </div>
    </div>
  );
}
