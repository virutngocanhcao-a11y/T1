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
  const endRaw = endDate ?? startDate;
  if (!start || !endRaw) return "END";
  // Dates come from date-only inputs (stored as UTC midnight), so treat the
  // end date as inclusive through the end of that day rather than its start.
  const end = new Date(endRaw);
  end.setUTCHours(23, 59, 59, 999);
  if (now < start) return "UPCOMING";
  if (now > end) return "END";
  return "RUNNING";
}
