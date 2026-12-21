"use client";

import { useEffect, useState } from "react";

type Booking = {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  totalAed: number;
  status: string;
  area: string;
  address: string;
  serviceDate: string;
  serviceTime: string;
  notes: string;
  nanoCoating: boolean;
  items: any;
  createdAt: string;
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    const url = filter ? `/api/admin/bookings?status=${filter}` : "/api/admin/bookings";
    fetch(url, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setBookings(data.bookings || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [filter]);

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/admin/bookings", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  const deleteBooking = async (id: string) => {
    if (!confirm("Delete this booking?")) return;
    await fetch("/api/admin/bookings", {
      method: "DELETE",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    load();
  };

  const statuses = ["", "pending", "confirmed", "completed", "cancelled"];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Bookings</h1>

      <div className="flex gap-2 mb-6">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
              filter === s
                ? "bg-brand-500 text-white"
                : "bg-white border border-gray-200 text-gray-500 hover:bg-gray-50"
            }`}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No bookings found</div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{b.customerName}</h3>
                  <p className="text-sm text-gray-500">{b.phone} · {b.area}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">AED {b.totalAed}</p>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      b.status === "completed"
                        ? "bg-emerald-100 text-emerald-700"
                        : b.status === "confirmed"
                        ? "bg-blue-100 text-blue-700"
                        : b.status === "cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              </div>

              {b.address && (
                <p className="text-sm text-gray-500 mb-2">{b.address}</p>
              )}
              {b.serviceDate && (
                <p className="text-sm text-gray-500 mb-2">
                  Date: {new Date(b.serviceDate).toLocaleDateString("en-AE")} · {b.serviceTime}
                </p>
              )}
              {b.notes && (
                <p className="text-sm text-gray-400 italic mb-2">{b.notes}</p>
              )}
              {b.nanoCoating && (
                <span className="inline-flex items-center gap-1 bg-brand-50 text-brand-600 text-xs font-semibold px-2 py-0.5 rounded-full mb-2">
                  Nano Shield
                </span>
              )}

              <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                {b.status === "pending" && (
                  <button
                    onClick={() => updateStatus(b.id, "confirmed")}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Confirm
                  </button>
                )}
                {(b.status === "pending" || b.status === "confirmed") && (
                  <button
                    onClick={() => updateStatus(b.id, "completed")}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    Complete
                  </button>
                )}
                {b.status !== "cancelled" && b.status !== "completed" && (
                  <button
                    onClick={() => updateStatus(b.id, "cancelled")}
                    className="text-xs font-semibold text-red-500 hover:text-red-600"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={() => deleteBooking(b.id)}
                  className="text-xs font-semibold text-gray-400 hover:text-red-500 ml-auto"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
