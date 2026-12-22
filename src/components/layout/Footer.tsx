"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Droplets, Phone, Mail, MessageCircle, Instagram, Facebook, Twitter } from "lucide-react";

const SERVICES = ["service1", "service2", "service3", "service4"] as const;
const FALLBACK_LOCATIONS = ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"];

type SiteSettings = {
  whatsappNumber?: string;
  phone?: string;
  email?: string;
  facebook?: string;
  instagram?: string;
  twitter?: string;
  serviceAreas?: string[];
  logo?: string;
};

export function Footer() {
  const t = useTranslations("footer");
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data?.siteSettings) setSettings(data.siteSettings);
      })
      .catch(() => {});
  }, []);

  const phone = settings?.phone || "+971 50 123 4567";
  const email = settings?.email || "hello@nanoshield.ae";
  const locations = settings?.serviceAreas?.length ? settings.serviceAreas : FALLBACK_LOCATIONS;
  const whatsappNumber = settings?.whatsappNumber?.replace(/[^0-9]/g, "") || "971501234567";
  const logoUrl = settings?.logo;

  return (
    <footer className="bg-brand-900 border-t border-white/10 py-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              {logoUrl ? (
                <img src={logoUrl} alt="NanoShield" className="h-9 w-auto" />
              ) : (
                <>
                  <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center ts-icon">
                    <Droplets className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-bold text-white text-lg ts-soft">NanoShield</span>
                </>
              )}
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              {t("description")}
            </p>
          </div>

          {/* Services */}
          <div>
            <p className="text-white/90 text-xs font-semibold tracking-widest uppercase mb-5 ts-soft">
              {t("servicesTitle")}
            </p>
            <ul className="space-y-3 text-white/70 text-sm">
              {SERVICES.map((s) => (
                <li key={s} className="hover:text-white transition-colors cursor-pointer">
                  {t(s)}
                </li>
              ))}
            </ul>
          </div>

          {/* Locations */}
          <div>
            <p className="text-white/90 text-xs font-semibold tracking-widest uppercase mb-5 ts-soft">
              {t("locationsTitle")}
            </p>
            <ul className="space-y-3 text-white/70 text-sm">
              {locations.map((loc) => (
                <li key={loc} className="hover:text-white transition-colors cursor-pointer">
                  {loc}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-white/90 text-xs font-semibold tracking-widest uppercase mb-5 ts-soft">
              {t("contactTitle")}
            </p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5 text-white/70">
                <Phone className="w-4 h-4 text-brand-500 ts-icon" />
                <span className="hover:text-white transition-colors cursor-pointer">
                  {phone}
                </span>
              </li>
              <li className="flex items-center gap-2.5 text-white/70">
                <Mail className="w-4 h-4 text-brand-500 ts-icon" />
                <span className="hover:text-white transition-colors cursor-pointer">
                  {email}
                </span>
              </li>
              <li className="flex items-center gap-2.5 text-white/70">
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white/70 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366] ts-icon" />
                  {t("whatsappChat")}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/60 text-xs">{t("copyright")}</p>
          <div className="flex items-center gap-5">
            <a
              href={settings?.instagram || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/50 hover:text-white transition-colors"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <a
              href={settings?.facebook || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/50 hover:text-white transition-colors"
            >
              <Facebook className="w-5 h-5" />
            </a>
            <a
              href={settings?.twitter || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/50 hover:text-white transition-colors"
            >
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}