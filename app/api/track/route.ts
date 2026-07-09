import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function startOfTodayUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : "/";

  await prisma.pageView.create({ data: { path } });

  const [total, today] = await Promise.all([
    prisma.pageView.count(),
    prisma.pageView.count({ where: { createdAt: { gte: startOfTodayUTC() } } }),
  ]);

  return NextResponse.json({ total, today });
}

export async function GET() {
  const [total, today] = await Promise.all([
    prisma.pageView.count(),
    prisma.pageView.count({ where: { createdAt: { gte: startOfTodayUTC() } } }),
  ]);
  return NextResponse.json({ total, today });
}
