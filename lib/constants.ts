export const CATEGORIES = ["LED", "BOOTH", "PROMO"] as const;
export const MEMBERS = ["Faker", "Oner", "Keria", "Doran", "Peyz", "DUO", "TRIO", "T1"] as const;
export const STATUSES = ["RUNNING", "UPCOMING", "END"] as const;
export const COUNTRIES = ["Vietnam", "KR", "China", "USA"] as const;
export const PROMO_TYPES = ["ADS IG", "News Paper", "TVC", "Metro", "ADS BOOTH"] as const;

export type Category = (typeof CATEGORIES)[number];
export type PromoType = (typeof PROMO_TYPES)[number];
export type MemberTag = (typeof MEMBERS)[number];
export type Status = (typeof STATUSES)[number];
export type Country = (typeof COUNTRIES)[number];

export function computeStatus(startDate: Date | null, endDate: Date | null): Status {
  const now = new Date();
  const start = startDate ?? endDate;
  const end = endDate ?? startDate;
  if (!start || !end) return "END";
  if (now < start) return "UPCOMING";
  if (now > end) return "END";
  return "RUNNING";
}
