"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { Droplets, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#calculator", tKey: "pricing" },
  { href: "#comparison", tKey: "howItWorks" },
  { href: "#trust", tKey: "safety" },
] as const;

export function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const navRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    // Fetch logo from site settings
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data?.siteSettings?.logo) setLogoUrl(data.siteSettings.logo);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    const logo = document.getElementById("navLogo");
    const mobileBtn = document.getElementById("mobileMenuBtn");

    function updateNav() {
      if (!nav) return;
      if (window.scrollY > 80) {
        nav.classList.remove("nav-transparent");
        nav.classList.add("nav-solid");
        if (logo) {
          logo.classList.remove("text-white", "ts-strong");
          logo.classList.add("text-gray-900");
        }
        if (mobileBtn) {
          mobileBtn.classList.remove("text-white", "ts-icon");
          mobileBtn.classList.add("text-gray-700");
        }
      } else {
        nav.classList.add("nav-transparent");
        nav.classList.remove("nav-solid");
        if (logo) {
          logo.classList.add("text-white", "ts-strong");
          logo.classList.remove("text-gray-900");
        }
        if (mobileBtn) {
          mobileBtn.classList.add("text-white", "ts-icon");
          mobileBtn.classList.remove("text-gray-700");
        }
      }
    }

    window.addEventListener("scroll", updateNav);
    updateNav();
    return () => window.removeEventListener("scroll", updateNav);
  }, []);

  // Close mobile menu on route change / resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
        if (mobileMenuRef.current) mobileMenuRef.current.classList.add("hidden");
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleMobile = (open: boolean) => {
    setMobileOpen(open);
    if (mobileMenuRef.current) {
      mobileMenuRef.current.classList.toggle("hidden", !open);
    }
  };

  const otherLocale = locale === "en" ? "ar" : "en";

  return (
    <>
      <nav
        ref={navRef}
        id="navbar"
        className="fixed top-0 left-0 right-0 z-50 nav-transparent"
      >
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href={`/${locale}`} className="flex items-center gap-2 group">
            {logoUrl ? (
              <img src={logoUrl} alt="NanoShield" className="h-9 w-auto" />
            ) : (
              <>
                <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-brand-500/30 transition-all duration-300 ts-icon">
                  <Droplets className="w-5 h-5 text-white" />
                </div>
                <span
                  id="navLogo"
                  className="font-bold text-lg tracking-tight text-white ts-strong transition-colors duration-300"
                >
                  NanoShield
                </span>
              </>
            )}
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.tKey}
                href={link.href}
                className="nav-link text-white/90 ts-soft text-sm font-medium hover:text-white transition-colors"
              >
                {t(link.tKey)}
              </a>
            ))}
            <Link
              href={`/${locale}#calculator`}
              className="btn-glow bg-brand-500 text-white text-xs font-semibold tracking-wider uppercase px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors"
            >
              {t("getQuote")}
            </Link>
            <Link
              href={`/${otherLocale}`}
              className="text-white/70 text-xs font-medium hover:text-white transition-colors border border-white/20 px-3 py-1.5 rounded-lg"
            >
              {otherLocale.toUpperCase()}
            </Link>
          </div>

          <button
            id="mobileMenuBtn"
            className="md:hidden text-white ts-icon p-2"
            onClick={() => toggleMobile(true)}
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        ref={mobileMenuRef}
        className="fixed inset-0 z-40 bg-brand-900/95 backdrop-blur-md flex flex-col items-center justify-center gap-6 hidden"
        onClick={(e) => {
          if (e.target === mobileMenuRef.current) toggleMobile(false);
        }}
      >
        <button
          className="absolute top-6 right-6 text-white p-2 z-50"
          onClick={() => toggleMobile(false)}
          aria-label="Close menu"
        >
          <X className="w-6 h-6" />
        </button>
        {NAV_LINKS.map((link) => (
          <a
            key={link.tKey}
            href={link.href}
            className="text-white text-xl font-semibold ts-medium"
            onClick={() => toggleMobile(false)}
          >
            {t(link.tKey)}
          </a>
        ))}
        <a
          href="#calculator"
          className="btn-glow bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-8 py-3 rounded-xl mt-4"
          onClick={() => toggleMobile(false)}
        >
          {t("getQuote")}
        </a>
        <Link
          href={`/${otherLocale}`}
          className="text-white/70 text-sm font-medium hover:text-white transition-colors border border-white/20 px-4 py-2 rounded-lg mt-2"
          onClick={() => toggleMobile(false)}
        >
          {otherLocale === "en" ? "English" : "العربية"}
        </Link>
      </div>
    </>
  );
}