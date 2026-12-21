import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { z } from "zod";
import { verifyToken } from "@/lib/auth";

// GET all settings
export async function GET(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const [siteSettings, hero, nanoCoating] = await Promise.all([
      db.siteSettings.findFirst({ where: { id: "default" } }),
      db.hero.findFirst({ where: { id: "default" } }),
      db.nanoCoating.findFirst({ where: { id: "default" } }),
    ]);
    return NextResponse.json({ siteSettings, hero, nanoCoating });
  } catch {
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

const updateSchema = z.object({
  siteSettings: z
    .object({
      logo: z.string().optional(),
      favicon: z.string().optional(),
      whatsappNumber: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      facebook: z.string().optional(),
      instagram: z.string().optional(),
      twitter: z.string().optional(),
      serviceAreas: z.array(z.string()).optional(),
    })
    .optional(),
  hero: z
    .object({
      badgeEn: z.string().optional(),
      badgeAr: z.string().optional(),
      headlineEn: z.string().optional(),
      headlineAr: z.string().optional(),
      subheadlineEn: z.string().optional(),
      subheadlineAr: z.string().optional(),
      ctaTextEn: z.string().optional(),
      ctaTextAr: z.string().optional(),
      backgroundImage: z.string().optional(),
      heroImage: z.string().optional(),
      comparisonBefore: z.string().optional(),
      comparisonAfter: z.string().optional(),
    })
    .optional(),
  nanoCoating: z
    .object({
      labelEn: z.string().optional(),
      labelAr: z.string().optional(),
      descriptionEn: z.string().optional(),
      descriptionAr: z.string().optional(),
      surchargePercent: z.number().optional(),
    })
    .optional(),
});

export async function PUT(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const data = updateSchema.parse(body);

    if (data.siteSettings) {
      await db.siteSettings.upsert({
        where: { id: "default" },
        update: data.siteSettings,
        create: { id: "default", ...data.siteSettings },
      });
    }
    if (data.hero) {
      // Strip empty strings so they don't fail on upsert
      const heroClean = Object.fromEntries(
        Object.entries(data.hero).filter(([_, v]) => v !== "" && v !== null)
      );
      if (Object.keys(heroClean).length > 0) {
        await db.hero.upsert({
          where: { id: "default" },
          update: heroClean,
          create: { id: "default", ...heroClean },
        });
      }
    }
    if (data.nanoCoating) {
      await db.nanoCoating.upsert({
        where: { id: "default" },
        update: data.nanoCoating,
        create: { id: "default", ...data.nanoCoating },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
