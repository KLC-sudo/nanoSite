import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "fallback-secret-change-me";

export type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

export function verifyToken(req: NextRequest): AdminUser | null {
  const token = req.cookies.get("ns_token")?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AdminUser;
    return decoded;
  } catch {
    return null;
  }
}

export function requireAdmin(req: NextRequest): AdminUser | NextResponse {
  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return user;
}