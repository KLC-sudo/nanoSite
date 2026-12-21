import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";

export async function GET() {
  try {
    const [serviceItems, nanoCoating, siteSettings, hero] = await Promise.all([
      db.serviceItem.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
      db.nanoCoating.findFirst(),
      db.siteSettings.findFirst(),
      db.hero.findFirst(),
    ]);

    return NextResponse.json({
      serviceItems,
      nanoCoating,
      siteSettings,
      hero,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}
