import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { deleteR2Image } from "@/lib/r2";
import { AD_POSITIONS, isValidAdLink } from "@/lib/ads";
import { getAdSlots } from "@/lib/adSlots";

export async function GET() {
  return NextResponse.json({ slots: await getAdSlots() });
}

export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const input: unknown[] = Array.isArray(body?.slots) ? body.slots : [];

  const next = new Map<number, { imageUrl: string | null; linkUrl: string | null }>();
  for (const raw of input) {
    const s = raw as { position?: unknown; imageUrl?: unknown; linkUrl?: unknown };
    const position = Number(s.position);
    if (!(AD_POSITIONS as readonly number[]).includes(position)) continue;
    const imageUrl = typeof s.imageUrl === "string" && s.imageUrl.trim() ? s.imageUrl.trim() : null;
    const linkUrl = typeof s.linkUrl === "string" && s.linkUrl.trim() ? s.linkUrl.trim() : null;
    if (linkUrl && !isValidAdLink(linkUrl)) {
      return NextResponse.json(
        { error: `Link ở vị trí ${position} không hợp lệ — cần bắt đầu bằng http:// hoặc https://` },
        { status: 400 }
      );
    }
    next.set(position, { imageUrl, linkUrl });
  }

  const previous = await getAdSlots();

  await prisma.$transaction(
    [...next.entries()].map(([position, data]) =>
      prisma.adSlot.upsert({ where: { position }, create: { position, ...data }, update: data })
    )
  );

  // Clean up banner images that were replaced or removed so they don't pile up in R2.
  const stillUsed = new Set((await getAdSlots()).map((s) => s.imageUrl).filter(Boolean));
  for (const old of previous) {
    if (old.imageUrl && !stillUsed.has(old.imageUrl)) await deleteR2Image(old.imageUrl);
  }

  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, slots: await getAdSlots() });
}
