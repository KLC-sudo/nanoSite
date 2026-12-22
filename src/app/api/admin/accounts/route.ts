import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { verifyToken } from "@/lib/auth";

const createSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().optional(),
  role: z.enum(["admin", "editor"]).optional().default("editor"),
});

const updateSchema = z.object({
  id: z.string().min(1),
  email: z.string().email().optional(),
  name: z.string().optional().nullable(),
  role: z.enum(["admin", "editor"]).optional(),
});

const changePasswordSchema = z.object({
  id: z.string().min(1),
  currentPassword: z.string().optional(), // optional: only needed when changing own password
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

// GET — list all admin accounts (only super admins)
export async function GET(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const accounts = await db.adminUser.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(accounts);
}

// POST — create a new admin account
export async function POST(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = createSchema.parse(body);

    // Check if email already exists
    const existing = await db.adminUser.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const account = await db.adminUser.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name || null,
        role: data.role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, account });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    console.error("Account create error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT — update account details (email, name, role)
export async function PUT(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = updateSchema.parse(body);

    // Prevent removing your own admin role
    if (data.id === user.id && data.role && data.role !== user.role) {
      return NextResponse.json({ error: "You cannot change your own role" }, { status: 403 });
    }

    // Check for email uniqueness if email is being changed
    if (data.email) {
      const existing = await db.adminUser.findFirst({
        where: { email: data.email, id: { not: data.id } },
      });
      if (existing) {
        return NextResponse.json({ error: "Another account already uses this email" }, { status: 409 });
      }
    }

    const updateData: Record<string, unknown> = {};
    if (data.email !== undefined) updateData.email = data.email;
    if (data.name !== undefined) updateData.name = data.name;
    if (data.role !== undefined) updateData.role = data.role;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const account = await db.adminUser.update({
      where: { id: data.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, account });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    console.error("Account update error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PATCH — change password
export async function PATCH(req: NextRequest) {
  const currentUser = verifyToken(req);
  if (!currentUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = changePasswordSchema.parse(body);

    // Only allow admins to change another account's password, or users to change their own
    if (data.id !== currentUser.id && currentUser.role !== "admin") {
      return NextResponse.json({ error: "Only admins can change other accounts' passwords" }, { status: 403 });
    }

    // If changing own password, verify current password
    if (data.id === currentUser.id && data.currentPassword) {
      const account = await db.adminUser.findUnique({ where: { id: data.id } });
      if (!account) return NextResponse.json({ error: "Account not found" }, { status: 404 });

      const valid = await bcrypt.compare(data.currentPassword, account.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
      }
    }

    // If admin is resetting another user's password, no current password needed — force reset
    const passwordHash = await bcrypt.hash(data.newPassword, 12);

    await db.adminUser.update({
      where: { id: data.id },
      data: { passwordHash },
    });

    return NextResponse.json({ success: true, message: "Password updated" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 });
    }
    console.error("Password change error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE — remove an admin account
export async function DELETE(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "Account ID required" }, { status: 400 });

    // Prevent deleting yourself
    if (id === user.id) {
      return NextResponse.json({ error: "You cannot delete your own account" }, { status: 403 });
    }

    await db.adminUser.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }
}