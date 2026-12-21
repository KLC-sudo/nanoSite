import { setRequestLocale } from "next-intl/server";
import { HeroSection } from "@/components/hero/HeroSection";
import { ServicesSection } from "@/components/services/ServicesSection";
import { CalculatorSection } from "@/components/calculator/CalculatorSection";
import { ComparisonSection } from "@/components/comparison/ComparisonSection";
import { TrustSection } from "@/components/trust/TrustSection";
import { CtaSection } from "@/components/cta/CtaSection";
import { db } from "@/lib/prisma";

// Force dynamic rendering so every request hits the DB (reflects live CMS changes)
export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
};

const FALLBACK_ITEMS: Array<{
  key: string; nameEn: string; nameAr: string; icon: string; basePrice: number;
  unitEn: string; unitAr: string;
  shortDescEn?: string; shortDescAr?: string; imageUrl?: string;
}> = [
  { key: "sofa", nameEn: "Sofa", nameAr: "أريكة", icon: "lucide:sofa", basePrice: 150, unitEn: "seat", unitAr: "مقعد", shortDescEn: "Premium deep clean & hydrophobic protection for sofas and couches.", shortDescAr: "تنظيف عميق وحماية مقاومة للماء للأرائك والمجالس." },
  { key: "mattress", nameEn: "Mattress", nameAr: "مرتبة", icon: "lucide:bed", basePrice: 120, unitEn: "unit", unitAr: "وحدة", shortDescEn: "Sanitize & protect your mattress from allergens and spills.", shortDescAr: "عقم واحمي مرتبتك من مسببات الحساسية والسكبات." },
  { key: "chair", nameEn: "Dining Chair", nameAr: "كرسي طعام", icon: "lucide:armchair", basePrice: 40, unitEn: "chair", unitAr: "كرسي", shortDescEn: "Restore and protect dining chairs from daily wear and spills.", shortDescAr: "جدّد واحمِ كراسي طعامك من التآكل اليومي والسكبات." },
  { key: "carpet", nameEn: "Carpet", nameAr: "سجاد", icon: "lucide:square", basePrice: 25, unitEn: "m²", unitAr: "م²", shortDescEn: "Professional carpet cleaning with long-lasting stain protection.", shortDescAr: "تنظيف سجاد احترافي مع حماية طويلة الأمد من البقع." },
  { key: "curtain", nameEn: "Curtain", nameAr: "ستارة", icon: "lucide:blinds", basePrice: 35, unitEn: "m", unitAr: "م", shortDescEn: "Refresh curtains with gentle cleaning and fabric protection.", shortDescAr: "انعش ستائرك بتنظيف لطيف وحماية للقماش." },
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
        shortDescEn: (item.shortDescEn as string) || undefined,
        shortDescAr: (item.shortDescAr as string) || undefined,
        imageUrl: (item.imageUrl as string) || undefined,
      }));
    }
    if (nanoConfig) nanoSurcharge = nanoConfig.surchargePercent;
  } catch {
    // DB not available — use fallback data
  }

  return (
    <>
      <HeroSection />
      <ServicesSection serviceItems={serviceItems} />
      <CalculatorSection serviceItems={serviceItems} nanoSurcharge={nanoSurcharge} />
      <ComparisonSection />
      <TrustSection />
      <CtaSection />
    </>
  );
}
