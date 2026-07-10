import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import fs from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "Thiếu file" }, { status: 400 });

  const ext = file.name.split(".").pop() || "jpg";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    // Filenames are unique per upload (timestamp + random), so a long cache is always safe.
    const blob = await put(filename, file, { access: "public", cacheControlMaxAge: 31536000 });
    return NextResponse.json({ url: blob.url });
  }

  // Local dev fallback: no Vercel Blob token configured, save under public/uploads.
  // This only works when the filesystem is writable (local machine) — on Vercel's
  // deployed filesystem this throws, which is expected: set up Vercel Blob instead.
  try {
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadsDir, filename), buffer);
    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch {
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình lưu trữ ảnh (BLOB_READ_WRITE_TOKEN). Tạo Blob Store trong Vercel Dashboard → Storage rồi thử lại.",
      },
      { status: 500 }
    );
  }
}
