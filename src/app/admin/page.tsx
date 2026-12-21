"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, DollarSign, Clock, CheckCircle2 } from "lucide-react";

type Booking = {
  id: string;
  customerName: string;
  phone: string;
  totalAed: number;
  status: string;
  area: string;
  createdAt: string;
  items: any;
};

export default function AdminDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, revenue: 0 });

  useEffect(() => {
    fetch("/api/admin/bookings", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        const all = data.bookings || [];
        setBookings(all.slice(0, 10));
        setStats({
          total: data.total || 0,
          pending: all.filter((b: Booking) => b.status === "pending").length,
          completed: all.filter((b: Booking) => b.status === "completed").length,
          revenue: all.reduce((sum: number, b: Booking) => sum + b.totalAed, 0),
        });
      })
      .catch(() => {});
  }, []);

  const statCards = [
    { label: "Total Bookings", value: stats.total, icon: CalendarCheck, color: "bg-blue-50 text-blue-500" },
    { label: "Pending", value: stats.pending, icon: Clock, color: "bg-amber-50 text-amber-500" },
    { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "bg-emerald-50 text-emerald-500" },
    { label: "Revenue (AED)", value: stats.revenue.toLocaleString(), icon: DollarSign, color: "bg-purple-50 text-purple-500" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
              <span className="text-sm text-gray-500">{card.label}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Bookings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-50">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Area</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-400">
                    No bookings yet
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-5 py-3 font-medium text-gray-800">{b.customerName}</td>
                    <td className="px-5 py-3 text-gray-500">{b.phone}</td>
                    <td className="px-5 py-3 text-gray-500">{b.area || "-"}</td>
                    <td className="px-5 py-3 font-medium text-gray-800">AED {b.totalAed}</td>
                    <td className="px-5 py-3">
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
                    </td>
                    <td className="px-5 py-3 text-gray-400">
                      {new Date(b.createdAt).toLocaleDateString("en-AE")}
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
