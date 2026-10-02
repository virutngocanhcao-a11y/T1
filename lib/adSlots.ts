import { prisma } from "@/lib/prisma";
import { AD_POSITIONS, type AdSlotDTO } from "@/lib/ads";

// Always returns all 4 slots (empty ones with null fields) in position order.
export async function getAdSlots(): Promise<AdSlotDTO[]> {
  const rows = await prisma.adSlot.findMany();
  return AD_POSITIONS.map((position) => {
    const row = rows.find((r) => r.position === position);
    return { position, imageUrl: row?.imageUrl ?? null, linkUrl: row?.linkUrl ?? null };
  });
}
