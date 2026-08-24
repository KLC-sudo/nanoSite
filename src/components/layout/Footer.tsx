import { useTranslations } from "next-intl";
import { Droplets, Phone, Mail, MessageCircle, Instagram, Facebook, Twitter } from "lucide-react";
import Link from "next/link";

const SERVICES = ["service1", "service2", "service3", "service4"] as const;
const LOCATIONS = ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"];

export function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="bg-brand-900 border-t border-white/10 py-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center ts-icon">
                <Droplets className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white text-lg ts-soft">NanoShield</span>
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
              {LOCATIONS.map((loc) => (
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
                  +971 50 123 4567
                </span>
              </li>
              <li className="flex items-center gap-2.5 text-white/70">
                <Mail className="w-4 h-4 text-brand-500 ts-icon" />
                <span className="hover:text-white transition-colors cursor-pointer">
                  hello@nanoshield.ae
                </span>
              </li>
              <li className="flex items-center gap-2.5 text-white/70">
                <MessageCircle className="w-4 h-4 text-[#25D366] ts-icon" />
                <span className="hover:text-white transition-colors cursor-pointer">
                  {t("whatsappChat")}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/60 text-xs">{t("copyright")}</p>
          <div className="flex items-center gap-5">
            <a href="#" className="text-white/50 hover:text-white transition-colors">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="#" className="text-white/50 hover:text-white transition-colors">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="text-white/50 hover:text-white transition-colors">
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
