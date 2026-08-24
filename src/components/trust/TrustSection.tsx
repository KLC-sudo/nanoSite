"use client";

import { useTranslations } from "next-intl";
import {
  Award,
  FlaskConicalOff,
  HeartPulse,
  Leaf,
  Wallet,
  Banknote,
  HandCoins,
  Building2,
  ShieldCheck,
  Star,
} from "lucide-react";

export function TrustSection() {
  const t = useTranslations("trust");

  const badges = [
    {
      icon: FlaskConicalOff,
      bg: "bg-emerald-50",
      color: "text-emerald-500",
      titleKey: "badge1Title" as const,
      descKey: "badge1Desc" as const,
    },
    {
      icon: HeartPulse,
      bg: "bg-pink-50",
      color: "text-pink-500",
      titleKey: "badge2Title" as const,
      descKey: "badge2Desc" as const,
    },
    {
      icon: Leaf,
      bg: "bg-sky-50",
      color: "text-sky-500",
      titleKey: "badge3Title" as const,
      descKey: "badge3Desc" as const,
    },
  ];

  const payments = [
    { icon: Wallet, bg: "bg-[#3CFFD0]/20", color: "text-[#00C9A7]", nameKey: "tabby" as const, descKey: "tabbyDesc" as const },
    { icon: Banknote, bg: "bg-orange-100", color: "text-orange-500", nameKey: "tamara" as const, descKey: "tamaraDesc" as const },
    { icon: HandCoins, bg: "bg-gray-100", color: "text-gray-500", nameKey: "cashCard" as const, descKey: "cashCardDesc" as const },
  ];

  const certifications = [
    { icon: Building2, text: t("municipality") },
    { icon: ShieldCheck, text: t("iso") },
    { icon: Star, text: t("rating") },
  ];

  return (
    <section id="trust" className="py-24 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14 fade-in-up visible">
          <span className="inline-flex items-center gap-1.5 text-brand-500 text-xs font-semibold tracking-widest uppercase mb-3">
            <Award className="w-3.5 h-3.5" />
            {t("badge")}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-3">
            {t("title")}
          </h2>
          <p className="text-gray-500 text-lg font-light">{t("subtitle")}</p>
        </div>

        {/* Trust badge cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16 fade-in-up visible">
          {badges.map((badge) => (
            <div
              key={badge.titleKey}
              className="ripple-container bg-white rounded-2xl border border-gray-100 p-8 text-center shadow-sm hover:shadow-md transition-shadow"
            >
              <div className={`w-16 h-16 rounded-2xl ${badge.bg} flex items-center justify-center mx-auto mb-5`}>
                <badge.icon className={`w-8 h-8 ${badge.color}`} />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">{t(badge.titleKey)}</h3>
              <p className="text-gray-400 text-sm">{t(badge.descKey)}</p>
            </div>
          ))}
        </div>

        {/* Payment options */}
        <div className="fade-in-up visible">
          <p className="text-center text-xs text-gray-400 tracking-widest uppercase font-semibold mb-6">
            {t("paymentTitle")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            {payments.map((pay) => (
              <div
                key={pay.nameKey}
                className="bg-white rounded-xl border border-gray-100 px-6 py-4 flex items-center gap-3 shadow-sm"
              >
                <div className={`w-10 h-10 rounded-lg ${pay.bg} flex items-center justify-center`}>
                  <pay.icon className={`w-5 h-5 ${pay.color}`} />
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">{t(pay.nameKey)}</p>
                  <p className="text-xs text-gray-400">{t(pay.descKey)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Certifications */}
        <div className="mt-12 flex items-center justify-center gap-6 fade-in-up visible">
          {certifications.map((cert, i) => (
            <div key={cert.text} className="flex items-center gap-2">
              {i > 0 && <div className="w-1 h-1 rounded-full bg-gray-300 mr-4" />}
              <cert.icon className="w-5 h-5 text-gray-600" />
              <span className="text-xs text-gray-500">{cert.text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
