"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Calculator, MessageCircle } from "lucide-react";

export function CtaSection() {
  const t = useTranslations("cta");
  const [whatsappNumber, setWhatsappNumber] = useState("971501234567");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data?.siteSettings?.whatsappNumber) {
          setWhatsappNumber(data.siteSettings.whatsappNumber.replace(/[^0-9]/g, ""));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="relative py-24 bg-brand-900 overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="https://picsum.photos/seed/nanoshield-cta-bg/1920/600.jpg"
          alt=""
          className="w-full h-full object-cover opacity-[0.06]"
        />
      </div>
      <div className="absolute inset-0 bg-brand-900/98" />
      <div className="absolute inset-0 bg-gradient-to-b from-brand-700/20 to-transparent" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 text-center fade-in-up visible">
        <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 ts-strong">
          {t("title")}
        </h2>
        <p className="text-white/80 text-lg font-light mb-10 max-w-xl mx-auto ts-medium">
          {t("subtitle")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="#calculator"
            className="btn-glow inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-8 py-4 rounded-xl hover:bg-brand-600 transition-colors"
          >
            <Calculator className="w-4 h-4" />
            {t("quote")}
          </a>
          <a
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hi NanoShield! I'd like to book a service.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp inline-flex items-center gap-2 bg-[#25D366] text-white text-sm font-semibold tracking-wider uppercase px-8 py-4 rounded-xl hover:bg-[#1da851] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            {t("whatsapp")}
          </a>
        </div>
      </div>
    </section>
  );
}