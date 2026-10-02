export const AD_POSITIONS = [1, 2, 3, 4] as const;
export const LEFT_AD_POSITIONS = [1, 2];
export const RIGHT_AD_POSITIONS = [3, 4];
export const AD_TITLE = "baeucrush thông tin đến bạn (⌁° ⌷ °⌁) !";

export type AdSlotDTO = { position: number; imageUrl: string | null; linkUrl: string | null };

export function isValidAdLink(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}
