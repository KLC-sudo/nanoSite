import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { items, nanoCoating, promoCode } = await req.json();

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "No items provided" }, { status: 400 });
    }

    // Fetch service items from DB
    const keys = items.map((i: { key: string }) => i.key);
    const serviceItems = await db.serviceItem.findMany({
      where: { key: { in: keys }, active: true },
    });

    const nanoConfig = await db.nanoCoating.findFirst();

    let baseTotal = 0;
    const breakdown = items.map((item: { key: string; qty: number }) => {
      const serviceItem = serviceItems.find((s: { key: string }) => s.key === item.key);
      if (!serviceItem) return null;
      const lineTotal = serviceItem.basePrice * item.qty;
      baseTotal += lineTotal;
      return {
        key: item.key,
        nameEn: serviceItem.nameEn,
        nameAr: serviceItem.nameAr,
        unitPrice: serviceItem.basePrice,
        qty: item.qty,
        unitEn: serviceItem.unitEn,
        unitAr: serviceItem.unitAr,
        lineTotal,
      };
    }).filter(Boolean);

    const surchargePercent = nanoConfig?.surchargePercent ?? 30;
    const nanoAddition = nanoCoating ? Math.round(baseTotal * (surchargePercent / 100)) : 0;
    let total = baseTotal + nanoAddition;

    // Promo code
    let discount = 0;
    if (promoCode) {
      const promo = await db.promoCode.findUnique({
        where: { code: promoCode.toUpperCase() },
      });
      if (promo?.active) {
        if (promo.discountPercent) {
          discount = Math.round(baseTotal * (promo.discountPercent / 100));
        } else if (promo.discountFixed) {
          discount = promo.discountFixed;
        }
      }
    }
    total = Math.max(0, total - discount);

    return NextResponse.json({
      baseTotal,
      nanoAddition,
      discount,
      total,
      breakdown,
      nanoSurchargePercent: surchargePercent,
    });
  } catch (error) {
    console.error("Pricing error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
