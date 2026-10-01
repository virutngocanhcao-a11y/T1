import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeStatus, CATEGORIES, MEMBERS } from "@/lib/constants";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 200) : "";
  const category = CATEGORIES.includes(body.category) ? body.category : null;
  const members: string[] = Array.isArray(body.members)
    ? body.members.filter((m: unknown): m is string => typeof m === "string" && (MEMBERS as readonly string[]).includes(m))
    : [];
  const regions: string[] = Array.isArray(body.region)
    ? body.region.filter((r: unknown): r is string => typeof r === "string" && r.trim().length > 0).map((r: string) => r.trim().slice(0, 60))
    : [];

  if (!name || !category || members.length === 0 || regions.length === 0) {
    return NextResponse.json({ error: "Thiếu thông tin bắt buộc" }, { status: 400 });
  }

  const organizer = typeof body.organizer === "string" ? body.organizer.trim().slice(0, 200) : null;
  const address = typeof body.address === "string" ? body.address.trim().slice(0, 300) : null;
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 1000) : null;
  const startDate = body.startDate ? new Date(body.startDate) : null;
  const endDate = body.endDate ? new Date(body.endDate) : null;

  const project = await prisma.project.create({
    data: {
      name,
      organizer,
      members: members.join(", "),
      category,
      promoType: null,
      status: computeStatus(startDate, endDate),
      startDate,
      endDate,
      timeLabel: startDate && endDate && body.startDate !== body.endDate ? `${body.startDate} - ${body.endDate}` : body.startDate || null,
      address,
      region: regions.join(", "),
      country: regions.join(", "),
      note,
      images: JSON.stringify([]),
      hidden: true,
      pending: true,
      source: "submission",
    },
  });

  return NextResponse.json({ ok: true, id: project.id }, { status: 201 });
}
