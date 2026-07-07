function fmt(iso: string): string {
  const d = new Date(iso);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${day}/${month}`;
}

export function formatDateTag(startDate: string | null, endDate: string | null): string | null {
  if (!startDate && !endDate) return null;
  const start = startDate ?? endDate!;
  const end = endDate ?? startDate!;
  if (fmt(start) === fmt(end)) return fmt(start);
  return `${fmt(start)} - ${fmt(end)}`;
}

export function monthLabel(startDate: string | null): string | null {
  if (!startDate) return null;
  const d = new Date(startDate);
  return `Tháng ${d.getUTCMonth() + 1}`;
}

export function dayLabel(startDate: string | null, endDate: string | null): string | null {
  return formatDateTag(startDate, endDate);
}
