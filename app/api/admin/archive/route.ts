import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { r2Client, r2Configured } from "@/lib/r2";

const ARCHIVE_AGE_MS = 365 * 24 * 60 * 60 * 1000;

function referenceDate(p: { startDate: Date | null; endDate: Date | null; createdAt: Date }): Date {
  return p.endDate ?? p.startDate ?? p.createdAt;
}

async function findEligibleIds(): Promise<string[]> {
  const cutoff = new Date(Date.now() - ARCHIVE_AGE_MS);
  const all = await prisma.project.findMany({
    select: { id: true, startDate: true, endDate: true, createdAt: true },
  });
  return all.filter((p) => referenceDate(p) < cutoff).map((p) => p.id);
}

export async function GET() {
  const cutoff = new Date(Date.now() - ARCHIVE_AGE_MS);
  const all = await prisma.project.findMany({
    select: { id: true, name: true, startDate: true, endDate: true, createdAt: true, images: true },
  });
  const eligible = all
    .filter((p) => referenceDate(p) < cutoff)
    .map((p) => ({
      id: p.id,
      name: p.name,
      refDate: referenceDate(p).toISOString(),
      imageCount: p.images ? (JSON.parse(p.images) as string[]).length : 0,
    }))
    .sort((a, b) => new Date(a.refDate).getTime() - new Date(b.refDate).getTime());

  return NextResponse.json({ cutoff: cutoff.toISOString(), count: eligible.length, projects: eligible });
}

async function buildBackupBuffer(projects: Awaited<ReturnType<typeof prisma.project.findMany>>): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet("Archived Projects");
  sheet.columns = [
    { header: "Tên project", key: "name", width: 45 },
    { header: "Project by", key: "organizer", width: 20 },
    { header: "Member", key: "members", width: 18 },
    { header: "Category", key: "category", width: 12 },
    { header: "Promo Type", key: "promoType", width: 15 },
    { header: "Status", key: "status", width: 10 },
    { header: "Ngày bắt đầu", key: "startDate", width: 14 },
    { header: "Ngày kết thúc", key: "endDate", width: 14 },
    { header: "Khu vực", key: "region", width: 20 },
    { header: "Địa chỉ", key: "address", width: 30 },
    { header: "Ghi chú", key: "note", width: 30 },
    { header: "Ảnh (URLs)", key: "images", width: 60 },
    { header: "Nguồn", key: "source", width: 12 },
    { header: "Ngày tạo", key: "createdAt", width: 14 },
  ];
  for (const p of projects) {
    sheet.addRow({
      name: p.name,
      organizer: p.organizer ?? "",
      members: p.members,
      category: p.category,
      promoType: p.promoType ?? "",
      status: p.status,
      startDate: p.startDate ? p.startDate.toISOString().slice(0, 10) : "",
      endDate: p.endDate ? p.endDate.toISOString().slice(0, 10) : "",
      region: p.region,
      address: p.address ?? "",
      note: p.note ?? "",
      images: p.images ? (JSON.parse(p.images) as string[]).join(", ") : "",
      source: p.source,
      createdAt: p.createdAt.toISOString().slice(0, 10),
    });
  }
  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

async function deleteR2Image(url: string) {
  if (!r2Configured || !r2Client || !process.env.R2_PUBLIC_URL) return;
  const prefix = `${process.env.R2_PUBLIC_URL}/`;
  if (!url.startsWith(prefix)) return;
  const key = url.slice(prefix.length);
  try {
    await r2Client.send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }));
  } catch (err) {
    console.error("Failed to delete R2 object", key, err);
  }
}

export async function POST() {
  if (!r2Configured || !r2Client) {
    return NextResponse.json(
      { error: "Chưa cấu hình R2 — không thể đảm bảo backup trước khi xoá nên huỷ thao tác." },
      { status: 500 }
    );
  }

  const eligibleIds = await findEligibleIds();
  if (eligibleIds.length === 0) {
    return NextResponse.json({ ok: true, count: 0, backupUrl: null });
  }

  const projects = await prisma.project.findMany({ where: { id: { in: eligibleIds } } });
  const buffer = await buildBackupBuffer(projects);

  const filename = `backups/t1-archive-${new Date().toISOString().replace(/[:.]/g, "-")}.xlsx`;
  let backupUrl: string | null = null;

  if (r2Configured && r2Client) {
    await r2Client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: filename,
        Body: buffer,
        ContentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      })
    );
    backupUrl = `${process.env.R2_PUBLIC_URL}/${filename}`;
  }

  for (const p of projects) {
    const images: string[] = p.images ? JSON.parse(p.images) : [];
    for (const url of images) await deleteR2Image(url);
  }

  await prisma.project.deleteMany({ where: { id: { in: eligibleIds } } });

  revalidatePath("/");

  return NextResponse.json({ ok: true, count: projects.length, backupUrl });
}
