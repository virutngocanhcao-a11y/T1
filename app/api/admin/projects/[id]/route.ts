import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeStatus } from "@/lib/constants";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(project);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const startDate = body.startDate ? new Date(body.startDate) : null;
  const endDate = body.endDate ? new Date(body.endDate) : null;

  const project = await prisma.project.update({
    where: { id: params.id },
    data: {
      name: body.name,
      organizer: body.organizer || null,
      members: body.members,
      category: body.category,
      promoType: body.category === "PROMO" ? body.promoType || null : null,
      status: body.status || computeStatus(startDate, endDate),
      startDate,
      endDate,
      timeLabel: body.timeLabel || null,
      address: body.address || null,
      region: body.region,
      country: body.country,
      note: body.note || null,
      images: JSON.stringify(body.images ?? []),
    },
  });
  return NextResponse.json(project);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
