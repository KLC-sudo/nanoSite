"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  StickyNote,
  Tag,
  ShieldCheck,
  CreditCard,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type CartItem = {
  key: string;
  name: string;
  qty: number;
  unitPrice: number;
  unit: string;
};

export default function BookingPage() {
  const t = useTranslations("booking");
  const locale = useLocale();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [nanoCoating, setNanoCoating] = useState(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    serviceDate: "",
    serviceTime: "",
    area: "Dubai",
    address: "",
    notes: "",
    promoCode: "",
  });

  const [promoDiscount, setPromoDiscount] = useState(0);
  const [serviceAreas, setServiceAreas] = useState<string[]>(["Dubai", "Abu Dhabi", "Sharjah", "Ajman"]);

  useEffect(() => {
    const stored = localStorage.getItem("nanoshield_cart");
    if (stored) {
      const parsed = JSON.parse(stored);
      setCart(parsed.items || []);
      // Respect the cart's nanoCoating state if set, otherwise default to true
      setNanoCoating(parsed.nanoCoating !== undefined ? parsed.nanoCoating : true);
    }
    setLoading(false);

    // Load service areas and settings from DB
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data?.siteSettings?.serviceAreas?.length > 0) {
          setServiceAreas(data.siteSettings.serviceAreas);
        }
      })
      .catch(() => {});
  }, []);

  const baseTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const nanoAddition = nanoCoating ? Math.round(baseTotal * 0.3) : 0;
  const total = Math.max(0, baseTotal + nanoAddition - promoDiscount);

  const applyPromo = async () => {
    if (!form.promoCode) return;
    try {
      const res = await fetch("/api/pricing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({ key: i.key, qty: i.qty })),
          nanoCoating,
          promoCode: form.promoCode,
        }),
      });
      const data = await res.json();
      if (data.discount) setPromoDiscount(data.discount);
    } catch {
      setPromoDiscount(0);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          phone: form.phone,
          email: form.email || undefined,
          items: cart.map((i) => ({
            key: i.key,
            name: i.name,
            qty: i.qty,
            unitPrice: i.unitPrice,
            unit: i.unit,
          })),
          nanoCoating,
          promoCode: form.promoCode || undefined,
          totalAed: total,
          serviceDate: form.serviceDate || undefined,
          serviceTime: form.serviceTime || undefined,
          area: form.area,
          address: form.address,
          notes: form.notes || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
        localStorage.removeItem("nanoshield_cart");
      }
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (cart.length === 0 && !submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20 px-6">
        <p className="text-gray-500 text-lg mb-6">Your cart is empty. Go back to calculate your quote.</p>
        <Link
          href={`/${locale}#calculator`}
          className="btn-glow bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:bg-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1 inline" /> {t("back")}
        </Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20 px-6">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">{t("successTitle")}</h1>
        <p className="text-gray-500 text-lg mb-8">{t("successMessage")}</p>
        <Link
          href={`/${locale}`}
          className="btn-glow bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:bg-brand-600 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-6">
        <Link
          href={`/${locale}#calculator`}
          className="inline-flex items-center gap-1.5 text-brand-500 text-sm font-semibold mb-8 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> {t("back")}
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">{t("title")}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Details */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-500" /> {t("dateLabel")}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="date"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  value={form.serviceDate}
                  onChange={(e) => setForm({ ...form, serviceDate: e.target.value })}
                />
                <select
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  value={form.serviceTime}
                  onChange={(e) => setForm({ ...form, serviceTime: e.target.value })}
                >
                  <option value="">{t("timeLabel")}</option>
                  <option value="morning">{t("timeSlotMorning")}</option>
                  <option value="afternoon">{t("timeSlotAfternoon")}</option>
                  <option value="evening">{t("timeSlotEvening")}</option>
                </select>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t("areaLabel")}</label>
                <select
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                >
                  {serviceAreas.map((area) => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t("addressLabel")}</label>
                <textarea
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  rows={3}
                  placeholder={t("addressPlaceholder")}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
            </div>

            {/* Contact */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-brand-500" /> Contact Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t("nameLabel")}</label>
                  <input
                    type="text"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t("phoneLabel")}</label>
                    <input
                      type="tel"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      placeholder="+971 5X XXX XXXX"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t("emailLabel")}</label>
                    <input
                      type="email"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t("notesLabel")}</label>
                  <textarea
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    rows={2}
                    placeholder={t("notesPlaceholder")}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-28">
              <h3 className="font-semibold text-gray-900 mb-4">{t("summary")}</h3>
              <div className="space-y-3 mb-4">
                {cart.map((item) => (
                  <div key={item.key} className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      {item.name} &times; {item.qty}
                    </span>
                    <span className="font-medium text-gray-800">AED {item.unitPrice * item.qty}</span>
                  </div>
                ))}
                {nanoCoating && (
                  <div className="flex justify-between text-sm">
                    <span className="text-brand-500">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1 inline" />
                      Nano-Shield (+30%)
                    </span>
                    <span className="font-medium text-brand-500">AED {nanoAddition}</span>
                  </div>
                )}
              </div>

              {/* Promo */}
              <div className="border-t border-gray-100 pt-4 mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">{t("promoLabel")}</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 uppercase"
                    placeholder="CODE"
                    value={form.promoCode}
                    onChange={(e) => setForm({ ...form, promoCode: e.target.value.toUpperCase() })}
                  />
                  <button
                    className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-200 transition-colors"
                    onClick={applyPromo}
                  >
                    {t("applyPromo")}
                  </button>
                </div>
                {promoDiscount > 0 && (
                  <p className="text-emerald-600 text-xs mt-1">-{t("discount")}: AED {promoDiscount}</p>
                )}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t("subtotal")}</span>
                  <span className="font-medium">AED {baseTotal + nanoAddition}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-600">
                    <span>{t("discount")}</span>
                    <span>-AED {promoDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-100">
                  <span>{t("total")}</span>
                  <span>AED {total}</span>
                </div>
              </div>

              <button
                className="w-full mt-6 btn-glow bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-6 py-3.5 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-40"
                disabled={submitting || !form.customerName || !form.phone}
                onClick={handleSubmit}
              >
                {submitting ? "Booking..." : t("confirm")}
              </button>

              <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                <MessageCircle className="w-3 h-3" />
                Confirmation via WhatsApp
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
