import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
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
      promoType: body.category === "ADS" ? body.promoType || null : null,
      status: computeStatus(startDate, endDate),
      startDate,
      endDate,
      timeLabel: body.timeLabel || null,
      address: body.address || null,
      region: body.region,
      // country is kept in sync with region — the UI no longer collects it separately.
      country: body.region,
      note: body.note || null,
      images: JSON.stringify(body.images ?? []),
      source: "admin",
    },
  });
  revalidatePath("/");
  return NextResponse.json(project, { status: 201 });
}
