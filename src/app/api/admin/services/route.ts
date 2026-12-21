import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { z } from "zod";
import { verifyToken } from "@/lib/auth";

const serviceSchema = z.object({
  key: z.string(),
  nameEn: z.string(),
  nameAr: z.string(),
  icon: z.string(),
  basePrice: z.number().min(0),
  unitEn: z.string(),
  unitAr: z.string(),
  descriptionEn: z.string().optional(),
  descriptionAr: z.string().optional(),
  shortDescEn: z.string().optional(),
  shortDescAr: z.string().optional(),
  imageUrl: z.string().optional(),
  sortOrder: z.number().optional(),
  active: z.boolean().optional(),
});

// GET all service items
export async function GET(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await db.serviceItem.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(items);
}

// PUT upsert service item
export async function PUT(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = serviceSchema.parse(body);

    const item = await db.serviceItem.upsert({
      where: { key: data.key },
      update: data,
      create: data,
    });

    return NextResponse.json({ success: true, item });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE service item
export async function DELETE(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { key } = await req.json();
    if (!key) return NextResponse.json({ error: "Key required" }, { status: 400 });
    await db.serviceItem.delete({ where: { key } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
