import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/prisma";

const bookingSchema = z.object({
  customerName: z.string().min(2),
  phone: z.string().min(8),
  email: z.string().email().optional().or(z.literal("")),
  whatsapp: z.string().optional(),
  items: z.array(
    z.object({
      key: z.string(),
      name: z.string(),
      qty: z.number().min(1),
      unitPrice: z.number(),
      unit: z.string(),
    })
  ),
  nanoCoating: z.boolean().default(false),
  promoCode: z.string().optional(),
  totalAed: z.number().min(0),
  serviceDate: z.string().optional(),
  serviceTime: z.string().optional(),
  area: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = bookingSchema.parse(body);

    // Validate promo code if provided
    let discountAed = 0;
    if (data.promoCode) {
      const promo = await db.promoCode.findUnique({
        where: { code: data.promoCode.toUpperCase() },
      });
      if (!promo || !promo.active) {
        return NextResponse.json({ error: "Invalid promo code" }, { status: 400 });
      }
      if (promo.validTo && promo.validTo < new Date()) {
        return NextResponse.json({ error: "Promo code expired" }, { status: 400 });
      }
      if (promo.maxUses && promo.currentUses >= promo.maxUses) {
        return NextResponse.json({ error: "Promo code usage limit reached" }, { status: 400 });
      }
      // Calculate discount
      const baseTotal = data.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
      if (promo.discountPercent) {
        discountAed = Math.round(baseTotal * (promo.discountPercent / 100));
      } else if (promo.discountFixed) {
        discountAed = promo.discountFixed;
      }
      // Increment usage
      await db.promoCode.update({
        where: { code: data.promoCode.toUpperCase() },
        data: { currentUses: { increment: 1 } },
      });
    }

    const finalTotal = Math.max(0, data.totalAed - discountAed);

    const booking = await db.booking.create({
      data: {
        customerName: data.customerName,
        phone: data.phone,
        email: data.email || null,
        whatsapp: data.whatsapp || null,
        items: data.items as any,
        nanoCoating: data.nanoCoating,
        promoCode: data.promoCode?.toUpperCase() || null,
        totalAed: finalTotal,
        discountAed,
        serviceDate: data.serviceDate ? new Date(data.serviceDate) : null,
        serviceTime: data.serviceTime || null,
        area: data.area || null,
        address: data.address || null,
        notes: data.notes || null,
      },
    });

    // Log analytics event
    await db.analyticsEvent.create({
      data: {
        event: "booking_created",
        payload: { bookingId: booking.id, total: finalTotal },
      },
    });

    return NextResponse.json({
      success: true,
      bookingId: booking.id,
      total: finalTotal,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Booking creation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  const bookings = await db.booking.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json(bookings);
}
