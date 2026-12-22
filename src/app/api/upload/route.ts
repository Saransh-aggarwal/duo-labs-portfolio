import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { MAX_IMAGE_BYTES } from "@/lib/thumbnail";

const ALLOWED_TYPES = new Map<string, string>([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES.get(file.type);
    if (!ext) {
      return NextResponse.json(
        { error: "Only PNG, JPG, WebP, or GIF images are allowed." },
        { status: 400 }
      );
    }

    if (!file.size || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image must be 2 MB or smaller." },
        { status: 400 }
      );
    }

    const filename = `duo-${Date.now()}-${crypto.randomUUID().slice(0, 6)}.${ext}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`portfolio/${filename}`, file, {
        access: "public",
      });
      return NextResponse.json({ url: blob.url, provider: "vercel-blob" });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    // Production deployments cannot reliably serve runtime writes to public/.
    if (process.env.NODE_ENV === "development") {
      try {
        const uploadDir = path.join(process.cwd(), "public", "uploads");
        await fs.mkdir(uploadDir, { recursive: true });
        await fs.writeFile(path.join(uploadDir, filename), buffer);
        return NextResponse.json({ url: `/uploads/${filename}`, provider: "local" });
      } catch {
        // Read-only development environments can use the same fallback.
      }
    }
    return NextResponse.json({
      url: `data:${file.type};base64,${buffer.toString("base64")}`,
      provider: "inline-data-url",
    });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
