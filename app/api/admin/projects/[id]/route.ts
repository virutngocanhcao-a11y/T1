import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { computeStatus } from "@/lib/constants";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(project);
}

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const startDate = body.startDate ? new Date(body.startDate) : null;
  const endDate = body.endDate ? new Date(body.endDate) : null;

  const existing = await prisma.project.findUnique({ where: { id }, select: { pending: true } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const project = await prisma.project.update({
    where: { id },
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
      // Saving a pending submission through the normal edit form is how it gets approved and published.
      ...(existing.pending ? { pending: false, hidden: false } : {}),
    },
  });
  revalidatePath("/");
  revalidatePath(`/project/${id}`);
  return NextResponse.json(project);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  const data: { hidden?: boolean; pending?: boolean } = {};
  if (typeof body.hidden === "boolean") data.hidden = body.hidden;
  if (typeof body.pending === "boolean") data.pending = body.pending;
  const project = await prisma.project.update({ where: { id }, data });
  revalidatePath("/");
  revalidatePath(`/project/${id}`);
  return NextResponse.json(project);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  await prisma.project.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath(`/project/${id}`);
  return NextResponse.json({ ok: true });
}
