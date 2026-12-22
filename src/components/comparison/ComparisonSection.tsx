"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { GitCompare, XCircle, ShieldCheck, Shield } from "lucide-react";

type ComparisonImages = {
  before?: string;
  after?: string;
};

export function ComparisonSection() {
  const t = useTranslations("comparison");
  const containerRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLImageElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [images, setImages] = useState<ComparisonImages>({});
  const [whatsappNumber, setWhatsappNumber] = useState("971501234567");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data?.hero?.comparisonBefore || data?.hero?.comparisonAfter) {
          setImages({
            before: data.hero.comparisonBefore,
            after: data.hero.comparisonAfter,
          });
        }
        if (data?.siteSettings?.whatsappNumber) {
          setWhatsappNumber(data.siteSettings.whatsappNumber.replace(/[^0-9]/g, ""));
        }
      })
      .catch(() => {});
  }, []);

  const setPosition = useCallback((clientX: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    let pos = (clientX - rect.left) / rect.width;
    pos = Math.max(0.05, Math.min(0.95, pos));
    const pct = pos * 100;
    if (afterRef.current) afterRef.current.style.clipPath = `inset(0 0 0 ${pct}%)`;
    if (lineRef.current) lineRef.current.style.left = `${pct}%`;
    if (handleRef.current) handleRef.current.style.left = `${pct}%`;
  }, []);

  return (
    <section id="comparison" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14 fade-in-up visible">
          <span className="inline-flex items-center gap-1.5 text-brand-500 text-xs font-semibold tracking-widest uppercase mb-3">
            <GitCompare className="w-3.5 h-3.5" />
            {t("badge")}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-3">
            {t("title")}
          </h2>
          <p className="text-gray-500 text-lg font-light max-w-2xl mx-auto">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Slider */}
          <div className="fade-in-up visible">
            <div
              ref={containerRef}
              className="comparison-container rounded-2xl aspect-[4/3] shadow-2xl shadow-gray-300/30"
              onMouseDown={(e) => { dragging.current = true; setPosition(e.clientX); }}
              onMouseMove={(e) => { if (dragging.current) setPosition(e.clientX); }}
              onMouseUp={() => (dragging.current = false)}
              onMouseLeave={() => (dragging.current = false)}
              onTouchStart={(e) => { dragging.current = true; setPosition(e.touches[0].clientX); }}
              onTouchMove={(e) => { if (dragging.current) setPosition(e.touches[0].clientX); }}
              onTouchEnd={() => (dragging.current = false)}
            >
              <img
                src={images.before || "https://picsum.photos/seed/coffee-stain-fabric/800/600.jpg"}
                alt="Untreated Fabric"
                className="before-img"
              />
              <img
                ref={afterRef}
                src={images.after || "https://picsum.photos/seed/water-droplet-beading/800/600.jpg"}
                alt="Nano Shield Treated"
                className="after-img"
              />
              <div ref={lineRef} className="slider-line" />
              <div ref={handleRef} className="slider-handle">
                <svg className="w-5 h-5 text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8L22 12L18 16M6 8L2 12L6 16" />
                </svg>
              </div>
              <div className="absolute top-4 left-4 z-20 bg-red-500/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-lg">
                {t("untreated")}
              </div>
              <div className="absolute top-4 right-4 z-20 bg-brand-500/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-lg">
                {t("nanoShield")}
              </div>
            </div>
          </div>

          {/* Info cards */}
          <div className="space-y-5 fade-in-up visible" style={{ transitionDelay: "0.15s" }}>
            <div className="ripple-container bg-red-50 border border-red-100 rounded-xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="font-semibold text-red-700 text-sm mb-1">{t("withoutTitle")}</p>
                <p className="text-red-600/70 text-sm">{t("withoutDesc")}</p>
              </div>
            </div>
            <div className="ripple-container bg-emerald-50 border border-emerald-100 rounded-xl p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="font-semibold text-emerald-700 text-sm mb-1">{t("withTitle")}</p>
                <p className="text-emerald-600/70 text-sm">{t("withDesc")}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="ripple-container bg-gray-50 border border-gray-100 rounded-xl p-4 text-center">
                <p className="text-3xl font-extrabold text-red-500 tracking-tight">2s</p>
                <p className="text-xs text-gray-400 mt-1">{t("stainAbsorption")}</p>
              </div>
              <div className="ripple-container bg-gray-50 border border-gray-100 rounded-xl p-4 text-center">
                <p className="text-3xl font-extrabold text-emerald-500 tracking-tight">0s</p>
                <p className="text-xs text-gray-400 mt-1">{t("stainPenetration")}</p>
              </div>
            </div>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hi NanoShield! I'd like to protect my furniture with Nano-Shield coating.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp inline-flex items-center gap-2 bg-[#25D366] text-white text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:bg-[#1da851] transition-colors"
            >
              <Shield className="w-4 h-4" />
              {t("cta")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}