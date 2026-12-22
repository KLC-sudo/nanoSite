"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { ShieldCheck, Calculator, MessageCircle, Leaf, Baby, Droplets, Play } from "lucide-react";

type HeroData = {
  badgeEn?: string;
  badgeAr?: string;
  headlineEn?: string;
  headlineAr?: string;
  subheadlineEn?: string;
  subheadlineAr?: string;
  ctaTextEn?: string;
  ctaTextAr?: string;
  backgroundImage?: string;
  heroImage?: string;
  overlayOpacity?: number;
};

export function HeroSection() {
  const t = useTranslations("hero");
  const locale = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);

  // Load hero content + settings from DB (live CMS)
  const [heroData, setHeroData] = useState<HeroData | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState("971501234567");

  const isVideoUrl = (url: string) => {
    const u = url.toLowerCase();
    return u.endsWith(".mp4") || u.endsWith(".webm") || u.endsWith(".mov");
  };

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data?.hero) setHeroData(data.hero);
        if (data?.siteSettings?.whatsappNumber) {
          setWhatsappNumber(data.siteSettings.whatsappNumber.replace(/[^0-9]/g, ""));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const els = containerRef.current?.querySelectorAll(".fade-in-up");
    els?.forEach((el) => {
      const obs = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            el.classList.add("visible");
            obs.unobserve(el);
          }
        },
        { threshold: 0.15 }
      );
      obs.observe(el);
    });
  }, []);

  // Determine which text to use: DB (live CMS) first, fallback to translation files
  const isAr = locale === "ar";
  const badgeText = isAr ? (heroData?.badgeAr || t("badge")) : (heroData?.badgeEn || t("badge"));
  const headlineText = isAr ? (heroData?.headlineAr || `${t("headlineLine1")} ${t("headlineLine2")} ${t("headlineLine3")}`) : (heroData?.headlineEn || `${t("headlineLine1")} ${t("headlineLine2")} ${t("headlineLine3")}`);
  const subheadlineText = isAr ? (heroData?.subheadlineAr || t("subheadline")) : (heroData?.subheadlineEn || t("subheadline"));
  const ctaText = isAr ? (heroData?.ctaTextAr || t("cta")) : (heroData?.ctaTextEn || t("cta"));

  // Split headline into 3 lines for the styled display
  const headlineParts = headlineText.split(".").filter(Boolean).map((s) => s.trim());
  // If only one line, use it as-is with the gradient on the last word group
  const hl1 = headlineParts[0] ? headlineParts[0] + "." : t("headlineLine1");
  const hl2 = headlineParts[1] || t("headlineLine2");
  const hl3 = headlineParts[2] || t("headlineLine3");

  const featureBadges = [
    { icon: Leaf, color: "text-emerald-400", label: t("feature1Label"), delay: "0s" },
    { icon: Baby, color: "text-pink-400", label: t("feature2Label"), delay: "0.5s" },
    { icon: Droplets, color: "text-glow-400", label: t("feature3Label"), delay: "1s" },
  ];

  const droplets = [
    { left: "25%", top: "40%", delay: "0s", w: 12, h: 16 },
    { left: "45%", top: "55%", delay: "0.6s", w: 10, h: 14 },
    { left: "60%", top: "35%", delay: "1.2s", w: 14, h: 18 },
    { left: "35%", top: "60%", delay: "1.8s", w: 8, h: 11 },
    { left: "70%", top: "50%", delay: "0.3s", w: 11, h: 15 },
    { left: "50%", top: "45%", delay: "1.5s", w: 9, h: 12 },
  ];

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center overflow-hidden bg-brand-900">
      <div className="absolute inset-0">
        {heroData?.backgroundImage && isVideoUrl(heroData.backgroundImage) ? (
          <video
            src={heroData.backgroundImage}
            className="w-full h-full object-cover opacity-15"
            autoPlay muted loop playsInline
          />
        ) : (
          <img
            src={heroData?.backgroundImage || "https://picsum.photos/seed/nanofabric-hero/1920/1080.jpg"}
            alt=""
            className="w-full h-full object-cover opacity-15"
          />
        )}
      </div>
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(90deg, rgba(0,22,41,${(heroData?.overlayOpacity ?? 80) / 100}) 0%, rgba(0,22,41,${(heroData?.overlayOpacity ?? 80) / 100 * 0.95}) 50%, rgba(0,22,41,${(heroData?.overlayOpacity ?? 80) / 100 * 0.7}) 100%)`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(0deg, rgba(0,22,41,${(heroData?.overlayOpacity ?? 80) / 100 * 0.8}) 0%, rgba(0,22,41,${(heroData?.overlayOpacity ?? 80) / 100 * 0.3}) 100%)`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-16 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left Column */}
        <div className="fade-in-up">
          <div className="flex items-center gap-2 mb-6">
            <span className="inline-flex items-center gap-1.5 bg-brand-500/20 text-glow-400 text-xs font-semibold tracking-widest uppercase px-3 py-1.5 rounded-full border border-brand-500/30 ts-soft">
              <ShieldCheck className="w-3.5 h-3.5" />
              {badgeText}
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-[0.95] tracking-tighter mb-6 ts-strong">
            {hl1}
            <br />
            <span
              className="bg-gradient-to-r from-glow-400 to-brand-500 bg-clip-text text-transparent"
              style={{ textShadow: "none" }}
            >
              {hl2}
            </span>
            <br />
            {hl3}
          </h1>

          <p className="text-lg md:text-xl text-white/80 font-light leading-relaxed max-w-xl mb-8 ts-medium">
            {subheadlineText}
          </p>

          {/* Badges */}
          <div className="flex flex-wrap gap-3 mb-10">
            {featureBadges.map((badge) => (
              <span
                key={badge.label}
                className="badge-pulse inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-xl border border-white/20 ts-soft"
                style={{ animationDelay: badge.delay }}
              >
                <badge.icon className={`w-4 h-4 ${badge.color} ts-icon`} />
                {badge.label}
              </span>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4">
            <a
              href="#calculator"
              className="btn-glow inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-7 py-3.5 rounded-xl hover:bg-brand-600 transition-colors"
            >
              <Calculator className="w-4 h-4" />
              {ctaText}
            </a>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hi NanoShield! I'd like to book a service.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp inline-flex items-center gap-2 bg-[#25D366] text-white text-sm font-semibold tracking-wider uppercase px-7 py-3.5 rounded-xl hover:bg-[#1da851] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {t("whatsapp")}
            </a>
          </div>
        </div>

        {/* Right Column - Hero Image */}
        <div
          className="fade-in-up relative rounded-2xl overflow-hidden aspect-[4/3] lg:aspect-auto lg:h-[520px] border border-white/10"
          style={{ transitionDelay: "0.2s" }}
        >
          {heroData?.heroImage && isVideoUrl(heroData.heroImage) ? (
            <video
              src={heroData.heroImage}
              className="w-full h-full object-cover"
              autoPlay muted loop playsInline
            />
          ) : (
            <img
              src={heroData?.heroImage || "https://picsum.photos/seed/sofa-light-upholstery/800/600.jpg"}
              alt="Treated Upholstery"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-brand-900/20" />
          <div className="shimmer absolute inset-0" />
          {droplets.map((d, i) => (
            <div
              key={i}
              className="droplet"
              style={{
                left: d.left,
                top: d.top,
                animationDelay: d.delay,
                width: d.w,
                height: d.h,
              }}
            />
          ))}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
            <span className="bg-white/15 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-lg border border-white/20 ts-soft">
              <Play className="w-3 h-3 mr-1 inline-block align-middle" />
              {t("hydrophobicDemo")}
            </span>
            <span className="bg-brand-500/80 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-lg ts-soft">
              {t("nanoShieldActive")}
            </span>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/60 ts-soft">
        <span className="text-[10px] tracking-widest uppercase font-medium">{t("scrollLabel")}</span>
        <div className="w-5 h-8 rounded-full border border-white/30 flex items-start justify-center pt-1.5">
          <div className="w-1 h-2 rounded-full bg-white/70 animate-bounce" />
        </div>
      </div>
    </section>
  );
}