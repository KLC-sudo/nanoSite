import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { verifyToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = verifyToken(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const ext = file.name.split(".").pop()?.toLowerCase();
    const allowedImages = ["jpg", "jpeg", "png", "webp", "gif"];
    const allowedVideos = ["mp4", "webm", "mov"];
    const isVideo = ext && allowedVideos.includes(ext);
    const allowed = isVideo ? allowedVideos : allowedImages;
    if (!ext || !allowed.includes(ext)) {
      return NextResponse.json({ error: `Invalid file type. Allowed: ${allowedImages.join(", ")}${isVideo ? "" : `, ${allowedVideos.join(", ")}`}` }, { status: 400 });
    }

    // Validate size (images: 5MB, videos: 50MB)
    const maxSize = isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ error: `File too large. Max ${isVideo ? "50MB" : "5MB"}` }, { status: 400 });
    }

    // Check for resize parameter
    const size = formData.get("size") ? Number(formData.get("size")) : null;
    let buffer: Buffer;
    const bytes = await file.arrayBuffer();
    buffer = Buffer.from(bytes);

    // If a resize size is requested and it's a resizable image, resize using sharp
    if (!isVideo && size && size > 0 && size <= 100 && (ext === "jpg" || ext === "jpeg" || ext === "png" || ext === "webp")) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const sharp = require("sharp");
        const targetWidth = Math.round(size * 8);
        if (targetWidth > 20 && targetWidth < 2000) {
          const resized = await sharp(buffer)
            .resize({ width: targetWidth, withoutEnlargement: false })
            .toBuffer();
          buffer = resized;
        }
      } catch {
        console.error("Sharp resize failed, saving original");
      }
    }

    // Generate unique filename
    const timestamp = Date.now();
    const sizeSuffix = size ? `-w${Math.round(size * 8)}` : "";
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filename = `${timestamp}${sizeSuffix}-${sanitizedName}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      success: true,
      url: `/api/uploads/${filename}`,
      filename,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}