export const COUNTDOWN_WINDOW_DAYS = 5;
export const SAME_DAY_END_WINDOW_HOURS = 5;

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function isSameDay(a: string, b: string): boolean {
  return a.slice(0, 10) === b.slice(0, 10);
}

// Date-only inputs ("2026-10-01") are stored as UTC midnight, so shift by the
// Vietnam UTC+7 offset to get the real start/end-of-day instant in VN time.
export function vnStartOfDayMs(iso: string): number {
  return new Date(iso).getTime() - VN_OFFSET_MS;
}
export function vnEndOfDayMs(iso: string): number {
  return new Date(iso).getTime() + (DAY_MS - VN_OFFSET_MS);
}

export type ProjectCountdown = { targetMs: number; label: string; tone: "green" | "red" };

export function getProjectCountdown(project: {
  category: string;
  status: string;
  startDate: string | null;
  endDate: string | null;
}): ProjectCountdown | null {
  const isBooth = project.category === "BOOTH";

  function withinWindow(targetMs: number | null, windowHours: number): boolean {
    if (targetMs === null) return false;
    const diffHours = (targetMs - Date.now()) / 3600000;
    return diffHours >= 0 && diffHours <= windowHours;
  }

  const sameDayStartEnd = !!(project.startDate && project.endDate && isSameDay(project.startDate, project.endDate));
  const endWindowHours = sameDayStartEnd ? SAME_DAY_END_WINDOW_HOURS : COUNTDOWN_WINDOW_DAYS * 24;
  const startTargetMs = project.startDate ? vnStartOfDayMs(project.startDate) : null;
  const endTargetMs = project.endDate ? vnEndOfDayMs(project.endDate) : null;

  if (project.status === "UPCOMING" && startTargetMs !== null && withinWindow(startTargetMs, COUNTDOWN_WINDOW_DAYS * 24)) {
    return { targetMs: startTargetMs, label: "Sắp diễn ra", tone: "green" };
  }
  if (isBooth && project.status === "RUNNING" && endTargetMs !== null && withinWindow(endTargetMs, endWindowHours)) {
    return { targetMs: endTargetMs, label: "Sắp kết thúc", tone: "red" };
  }
  return null;
}
