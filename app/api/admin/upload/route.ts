import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs/promises";
import path from "path";
import { r2Client, r2Configured } from "@/lib/r2";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "Thiếu file" }, { status: 400 });

  const ext = file.name.split(".").pop() || "jpg";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  if (r2Configured && r2Client) {
    const buffer = Buffer.from(await file.arrayBuffer());
    await r2Client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: filename,
        Body: buffer,
        ContentType: file.type || "application/octet-stream",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    const url = `${process.env.R2_PUBLIC_URL}/${filename}`;
    return NextResponse.json({ url });
  }

  // Local dev fallback: no R2 credentials configured, save under public/uploads.
  // This only works when the filesystem is writable (local machine) — on Vercel's
  // deployed filesystem this throws, which is expected: set up R2 instead.
  try {
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadsDir, filename), buffer);
    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch {
    return NextResponse.json(
      {
        error: "Chưa cấu hình lưu trữ ảnh (R2). Kiểm tra biến môi trường R2_* rồi thử lại.",
      },
      { status: 500 }
    );
  }
}
