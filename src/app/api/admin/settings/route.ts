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
      logo: z.string().optional().nullable(),
      favicon: z.string().optional().nullable(),
      whatsappNumber: z.string().optional(),
      phone: z.string().optional().nullable(),
      email: z.string().optional().nullable(),
      facebook: z.string().optional().nullable(),
      instagram: z.string().optional().nullable(),
      twitter: z.string().optional().nullable(),
      serviceAreas: z.array(z.string()).optional(),
    })
    .passthrough()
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
      backgroundImage: z.string().optional().nullable(),
      heroImage: z.string().optional().nullable(),
      comparisonBefore: z.string().optional().nullable(),
      comparisonAfter: z.string().optional().nullable(),
    })
    .passthrough()
    .optional(),
  nanoCoating: z
    .object({
      labelEn: z.string().optional(),
      labelAr: z.string().optional(),
      descriptionEn: z.string().optional(),
      descriptionAr: z.string().optional(),
      surchargePercent: z.number().optional(),
    })
    .passthrough()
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
      console.error("Settings validation error:", JSON.stringify(error.errors));
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
