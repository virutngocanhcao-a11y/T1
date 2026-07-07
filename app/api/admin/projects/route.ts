import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeStatus } from "@/lib/constants";

export async function GET() {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const startDate = body.startDate ? new Date(body.startDate) : null;
  const endDate = body.endDate ? new Date(body.endDate) : null;

  const project = await prisma.project.create({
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
  return NextResponse.json(project, { status: 201 });
}
