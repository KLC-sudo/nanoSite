import { setRequestLocale } from "next-intl/server";
import { HeroSection } from "@/components/hero/HeroSection";
import { CalculatorSection } from "@/components/calculator/CalculatorSection";
import { ComparisonSection } from "@/components/comparison/ComparisonSection";
import { TrustSection } from "@/components/trust/TrustSection";
import { CtaSection } from "@/components/cta/CtaSection";
import { db } from "@/lib/prisma";

type Props = {
  params: Promise<{ locale: string }>;
};

const FALLBACK_ITEMS = [
  { key: "sofa", nameEn: "Sofa", nameAr: "أريكة", icon: "lucide:sofa", basePrice: 150, unitEn: "seat", unitAr: "مقعد" },
  { key: "mattress", nameEn: "Mattress", nameAr: "مرتبة", icon: "lucide:bed", basePrice: 120, unitEn: "unit", unitAr: "وحدة" },
  { key: "chair", nameEn: "Dining Chair", nameAr: "كرسي طعام", icon: "lucide:armchair", basePrice: 40, unitEn: "chair", unitAr: "كرسي" },
  { key: "carpet", nameEn: "Carpet", nameAr: "سجاد", icon: "lucide:square", basePrice: 25, unitEn: "m²", unitAr: "م²" },
  { key: "curtain", nameEn: "Curtain", nameAr: "ستارة", icon: "lucide:blinds", basePrice: 35, unitEn: "m", unitAr: "م" },
];

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  let serviceItems = FALLBACK_ITEMS;
  let nanoSurcharge = 30;

  try {
    const [dbItems, nanoConfig] = await Promise.all([
      db.serviceItem.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
      db.nanoCoating.findFirst(),
    ]);
    if (dbItems.length > 0) {
      serviceItems = dbItems.map((item: Record<string, unknown>) => ({
        key: item.key as string,
        nameEn: item.nameEn as string,
        nameAr: item.nameAr as string,
        icon: item.icon as string,
        basePrice: item.basePrice as number,
        unitEn: item.unitEn as string,
        unitAr: item.unitAr as string,
      }));
    }
    if (nanoConfig) nanoSurcharge = nanoConfig.surchargePercent;
  } catch {
    // DB not available — use fallback data
  }

  return (
    <>
      <HeroSection />
      <CalculatorSection serviceItems={serviceItems} nanoSurcharge={nanoSurcharge} />
      <ComparisonSection />
      <TrustSection />
      <CtaSection />
    </>
  );
}
