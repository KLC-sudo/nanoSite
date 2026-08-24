"use client";

import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function ThankYouPage() {
  const t = useTranslations("booking");
  const locale = useLocale();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center pt-20 px-6">
      <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
        <CheckCircle2 className="w-10 h-10 text-emerald-500" />
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-3">{t("successTitle")}</h1>
      <p className="text-gray-500 text-lg mb-8 text-center max-w-md">
        {t("successMessage")}
      </p>
      <Link
        href={`/${locale}`}
        className="btn-glow bg-brand-500 text-white text-sm font-semibold tracking-wider uppercase px-6 py-3 rounded-xl hover:bg-brand-600 transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
