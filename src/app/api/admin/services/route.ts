import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { z } from "zod";

const serviceSchema = z.object({
  key: z.string(),
  nameEn: z.string(),
  nameAr: z.string(),
  icon: z.string(),
  basePrice: z.number().min(0),
  unitEn: z.string(),
  unitAr: z.string(),
  sortOrder: z.number().optional(),
  active: z.boolean().optional(),
});

// GET all service items
export async function GET() {
  const items = await db.serviceItem.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(items);
}

// PUT upsert service item
export async function PUT(req: NextRequest) {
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
  try {
    const { key } = await req.json();
    if (!key) return NextResponse.json({ error: "Key required" }, { status: 400 });
    await db.serviceItem.delete({ where: { key } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
