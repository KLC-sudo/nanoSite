"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import {
  Calculator,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  MessageCircle,
  Minus,
  Plus,
  Wallet,
  CreditCard,
} from "lucide-react";
import { cn, buildBookingMessage } from "@/lib/utils";

type ServiceItem = {
  key: string;
  nameEn: string;
  nameAr: string;
  icon: string;
  basePrice: number;
  unitEn: string;
  unitAr: string;
};

type Props = {
  serviceItems: ServiceItem[];
  nanoSurcharge: number;
};

export function CalculatorSection({ serviceItems, nanoSurcharge }: Props) {
  const t = useTranslations("calculator");
  const locale = useLocale();
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [nanoActive, setNanoActive] = useState(true);
  const [animatedTotal, setAnimatedTotal] = useState(0);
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

  const selectedKeys = Object.keys(selected);
  const hasItems = selectedKeys.length > 0;

  // Price calculation
  const baseTotal = selectedKeys.reduce((sum, key) => {
    const item = serviceItems.find((s) => s.key === key)!;
    return sum + item.basePrice * selected[key];
  }, 0);
  const total = nanoActive ? Math.round(baseTotal * (1 + nanoSurcharge / 100)) : baseTotal;

  // Animated price counter
  useEffect(() => {
    const start = animatedTotal;
    const end = total;
    const duration = 400;
    const startTime = performance.now();
    function animate(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedTotal(Math.round(start + (end - start) * eased));
      if (progress < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }, [total]);

  const toggleItem = (key: string) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = 1;
      }
      return next;
    });
  };

  const updateQty = (key: string, delta: number) => {
    setSelected((prev) => {
      const next = { ...prev };
      const newVal = (next[key] || 1) + delta;
      if (newVal < 1) return next;
      next[key] = newVal;
      return next;
    });
  };

  const getName = (item: ServiceItem) => (locale === "ar" ? item.nameAr : item.nameEn);
  const getUnit = (item: ServiceItem) => (locale === "ar" ? item.unitAr : item.unitEn);

  const whatsappMessage = buildBookingMessage(
    selectedKeys.map((key) => {
      const item = serviceItems.find((s) => s.key === key)!;
      return { name: getName(item), qty: selected[key], unit: getUnit(item) };
    }),
    nanoActive,
    total
  );

  // Ripple effect
  useEffect(() => {
    const containers = document.querySelectorAll(".ripple-container");
    const handlers: Array<{ el: Element; handler: (e: Event) => void }> = [];
    containers.forEach((container) => {
      const handler = function (this: HTMLElement, e: Event) {
        const me = e as MouseEvent;
        const rect = this.getBoundingClientRect();
        const ripple = document.createElement("span");
        ripple.classList.add("ripple");
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + "px";
        ripple.style.left = (me.clientX - rect.left - size / 2) + "px";
        ripple.style.top = (me.clientY - rect.top - size / 2) + "px";
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
      };
      container.addEventListener("mouseenter", handler as any);
      handlers.push({ el: container, handler: handler as any });
    });
    return () => {
      handlers.forEach(({ el, handler }) => el.removeEventListener("mouseenter", handler));
    };
  }, [step]);

  const stepDots = [
    { num: 1, active: step === 1, completed: step > 1 },
    { num: 2, active: step === 2, completed: step > 2 },
    { num: 3, active: step === 3, completed: false },
  ];

  return (
    <section id="calculator" className="py-24 bg-gray-50">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-12 fade-in-up visible">
          <span className="inline-flex items-center gap-1.5 text-brand-500 text-xs font-semibold tracking-widest uppercase mb-3">
            <Calculator className="w-3.5 h-3.5" />
            {t("badge")}
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-3">
            {t("title")}
          </h2>
          <p className="text-gray-500 text-lg font-light">{t("subtitle")}</p>
        </div>

        {/* Step dots */}
        <div className="flex items-center justify-center gap-3 mb-10">
          {stepDots.map((dot, i) => (
            <div key={dot.num} className="flex items-center gap-3">
              <div
                className="step-dot w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold"
                style={{
                  borderColor: dot.active ? "#0072CE" : dot.completed ? "#10B981" : "#e5e7eb",
                  background: dot.active ? "#0072CE" : dot.completed ? "#10B981" : "#fff",
                  color: dot.active || dot.completed ? "#fff" : "#9ca3af",
                }}
              >
                {dot.num}
              </div>
              {i < stepDots.length - 1 && (
                <div
                  className="w-12 h-0.5"
                  style={{ background: step > dot.num ? "#10B981" : "#e5e7eb" }}
                />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
          {/* Step 1: Item Selection */}
          <div className={cn("p-8 md:p-10", step !== 1 && "hidden")}>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{t("step1Title")}</h3>
            <p className="text-gray-400 text-sm mb-6">{t("step1Desc")}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {serviceItems.map((item) => (
                <div
                  key={item.key}
                  className={cn(
                    "item-card ripple-container rounded-xl border-2 p-4 text-center",
                    selected[item.key]
                      ? "selected"
                      : "border-gray-100"
                  )}
                  onClick={() => toggleItem(item.key)}
                >
                  <div className="text-3xl text-brand-500 mb-2">
                    <IconForItem icon={item.icon} />
                  </div>
                  <p className="text-sm font-semibold text-gray-800">{getName(item)}</p>
                  <p className="text-xs text-gray-400">
                    {t("from")} AED {item.basePrice}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex justify-end">
              <button
                className="btn-glow bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                disabled={!hasItems}
                onClick={() => setStep(2)}
              >
                {t("next")} <ArrowRight className="w-4 h-4 ml-1 inline-block" />
              </button>
            </div>
          </div>

          {/* Step 2: Quantity */}
          <div className={cn("p-8 md:p-10", step !== 2 && "hidden")}>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{t("step2Title")}</h3>
            <p className="text-gray-400 text-sm mb-6">{t("step2Desc")}</p>
            <div className="space-y-4">
              {selectedKeys.map((key) => {
                const item = serviceItems.find((s) => s.key === key)!;
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between bg-gray-50 rounded-xl px-5 py-4 border border-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-xl text-brand-500">
                        <IconForItem icon={item.icon} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{getName(item)}</p>
                        <p className="text-xs text-gray-400">
                          AED {item.basePrice}/{getUnit(item)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors"
                        onClick={() => updateQty(key, -1)}
                        disabled={selected[key] <= 1}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-gray-800">
                        {selected[key]}
                      </span>
                      <button
                        className="w-9 h-9 rounded-lg bg-brand-500 text-white flex items-center justify-center hover:bg-brand-600 transition-colors"
                        onClick={() => updateQty(key, 1)}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 flex justify-between">
              <button
                className="text-gray-400 text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:text-gray-600 transition-colors"
                onClick={() => setStep(1)}
              >
                <ArrowLeft className="w-4 h-4 mr-1 inline-block" /> {t("back")}
              </button>
              <button
                className="btn-glow bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:bg-brand-600 transition-colors"
                onClick={() => setStep(3)}
              >
                {t("next")} <ArrowRight className="w-4 h-4 ml-1 inline-block" />
              </button>
            </div>
          </div>

          {/* Step 3: Nano Shield + Total */}
          <div className={cn("p-8 md:p-10", step !== 3 && "hidden")}>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{t("step3Title")}</h3>
            <p className="text-gray-400 text-sm mb-6">{t("step3Desc")}</p>

            {/* Nano toggle */}
            <div className="flex items-center justify-between bg-gray-50 rounded-xl p-5 border border-gray-100 mb-8">
              <div>
                <p className="text-sm font-semibold text-gray-800">{t("nanoLabel")}</p>
                <p className="text-xs text-gray-400 mt-1">{t("nanoDesc")}</p>
              </div>
              <button
                className={cn(
                  "relative w-14 h-7 rounded-full flex-shrink-0 ml-4 toggle-track",
                  nanoActive ? "bg-brand-500" : "bg-gray-300"
                )}
                onClick={() => setNanoActive(!nanoActive)}
              >
                <div
                  className="toggle-knob w-5 h-5 rounded-full bg-white shadow-md absolute top-1 left-1"
                  style={{ transform: nanoActive ? "translateX(28px)" : "translateX(0)" }}
                />
              </button>
            </div>

            {/* Price total */}
            <div className="bg-brand-500/5 border border-brand-500/20 rounded-xl p-6 mb-6">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <p className="text-xs text-brand-500 font-semibold tracking-widest uppercase mb-1">
                    {t("estimatedTotal")}
                  </p>
                  <p className="text-4xl font-extrabold text-gray-900 tracking-tight">
                    AED <span>{animatedTotal}</span>
                  </p>
                </div>
                {nanoActive && (
                  <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5" /> {t("nanoIncluded")}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <CreditCard className="w-4 h-4" />
                <span>
                  {t("tabbyInfo")}{" "}
                  <strong className="text-gray-800">
                    AED {Math.ceil(animatedTotal / 4)}/mo
                  </strong>{" "}
                  {t("tabbyInfo2")}{" "}
                  <span className="inline-flex items-center gap-0.5 font-semibold text-brand-500">
                    <Wallet className="w-3.5 h-3.5" /> Tabby
                  </span>
                </span>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-2 mb-8">
              {selectedKeys.map((key) => {
                const item = serviceItems.find((s) => s.key === key)!;
                const lineTotal = item.basePrice * selected[key];
                return (
                  <div key={key} className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      {getName(item)} &times; {selected[key]} {getUnit(item)}
                    </span>
                    <span className="font-semibold text-gray-800">AED {lineTotal}</span>
                  </div>
                );
              })}
              {nanoActive && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-brand-500 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 mr-1 inline-block" />
                    Nano-Shield (+{nanoSurcharge}%)
                  </span>
                  <span className="font-semibold text-brand-500">
                    AED {total - baseTotal}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <button
                className="text-gray-400 text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:text-gray-600 transition-colors"
                onClick={() => setStep(2)}
              >
                <ArrowLeft className="w-4 h-4 mr-1 inline-block" /> {t("back")}
              </button>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp inline-flex items-center gap-2 bg-[#25D366] text-white text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:bg-[#1da851] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> {t("bookWhatsApp")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function IconForItem({ icon }: { icon: string }) {
  // Map icon strings to lucide components
  const map: Record<string, React.ReactNode> = {
    sofa: <span role="img" aria-label="sofa">&#x1F6CB;&#xFE0F;</span>,
    mattress: <span role="img" aria-label="mattress">&#x1F6CF;&#xFE0F;</span>,
    chair: <span role="img" aria-label="chair">&#x1F6CB;&#xFE0F;</span>,
    carpet: <span role="img" aria-label="carpet">&#x1F5A4;</span>,
    curtain: <span role="img" aria-label="curtain">&#x1F576;&#xFE0F;</span>,
  };
  // Extract key from "lucide:sofa" format
  const key = icon.includes(":") ? icon.split(":")[1] : icon;
  return map[key] || <Calculator className="w-7 h-7 inline" />;
}
