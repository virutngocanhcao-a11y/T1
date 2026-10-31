import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function startOfTodayUTC() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

// Counting the whole PageView table on every visit is the most expensive thing this site does,
// so keep the totals in memory (Fluid compute reuses instances) and only re-count every few minutes.
const COUNT_TTL_MS = 5 * 60 * 1000;
let cached: { total: number; today: number; day: number; at: number } | null = null;

async function getCounts() {
  const day = startOfTodayUTC().getTime();
  if (cached && cached.day === day && Date.now() - cached.at < COUNT_TTL_MS) return cached;
  const [total, today] = await Promise.all([
    prisma.pageView.count(),
    prisma.pageView.count({ where: { createdAt: { gte: new Date(day) } } }),
  ]);
  cached = { total, today, day, at: Date.now() };
  return cached;
}

const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : "/";
  const isBot = BOT_UA.test(req.headers.get("user-agent") ?? "");

  const counts = await getCounts();
  if (!isBot) {
    await prisma.pageView.create({ data: { path } });
    counts.total += 1;
    counts.today += 1;
  }

  return NextResponse.json({ total: counts.total, today: counts.today });
}

export async function GET() {
  const { total, today } = await getCounts();
  return NextResponse.json(
    { total, today },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  );
}
