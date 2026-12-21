"use client";

import { useTranslations, useLocale } from "next-intl";
import { Sparkles, ChevronRight, ShieldCheck, Droplets, Wind } from "lucide-react";

type ServiceItem = {
  key: string;
  nameEn: string;
  nameAr: string;
  shortDescEn?: string;
  shortDescAr?: string;
  imageUrl?: string;
  icon: string;
  basePrice: number;
};

type Props = {
  serviceItems: ServiceItem[];
};

export function ServicesSection({ serviceItems }: Props) {
  const t = useTranslations("services");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const Chevron = isRtl ? ChevronRight : ChevronRight;

  return (
    <section id="services" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14 fade-in-up visible">
          <span className="inline-flex items-center gap-1.5 text-brand-500 text-xs font-semibold tracking-widest uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            {t("badge")}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-3">
            {t("title")}
          </h2>
          <p className="text-gray-500 text-lg font-light max-w-2xl mx-auto">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {serviceItems.map((item, index) => {
            const name = locale === "ar" ? item.nameAr : item.nameEn;
            const desc = locale === "ar" ? (item.shortDescAr || "") : (item.shortDescEn || "");
            const isEven = index % 2 === 0;

            return (
              <div
                key={item.key}
                className="group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 fade-in-up visible"
                style={{ transitionDelay: `${index * 0.1}s` }}
              >
                {/* Image */}
                <div className="relative h-52 overflow-hidden bg-brand-50">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="relative">
                        <div className="w-20 h-20 rounded-2xl bg-brand-100 flex items-center justify-center">
                          <span className="text-4xl">
                            {item.key === "sofa" ? "🛋️" : item.key === "mattress" ? "🛏️" : item.key === "chair" ? "💺" : item.key === "carpet" ? "🟫" : "🪟"}
                          </span>
                        </div>
                        {/* Decorative dots */}
                        <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-glow-400/30" />
                        <div className="absolute -bottom-1 -left-1 w-3 h-3 rounded-full bg-brand-500/20" />
                      </div>
                    </div>
                  )}
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {/* Price badge */}
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-brand-600 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                    AED {item.basePrice}+
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-brand-600 transition-colors">
                    {name}
                  </h3>
                  {desc && (
                    <p className="text-gray-500 text-sm leading-relaxed mb-4">{desc}</p>
                  )}

                  {/* Feature tags */}
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                      <ShieldCheck className="w-3 h-3" />
                      {t("nanoTag")}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full">
                      <Droplets className="w-3 h-3" />
                      {t("waterTag")}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                      <Wind className="w-3 h-3" />
                      {t("deepTag")}
                    </span>
                  </div>

                  {/* CTA */}
                  <a
                    href="#calculator"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 hover:text-brand-600 transition-colors group/link"
                  >
                    {t("bookNow")}
                    <ChevronRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}