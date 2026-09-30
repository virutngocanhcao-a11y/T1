const MEMBER_COLORS: Record<string, string> = {
  Faker: "bg-red-100 text-red-700",
  Oner: "bg-green-100 text-green-700",
  Keria: "bg-pink-100 text-pink-700",
  Doran: "bg-amber-100 text-amber-700",
  Peyz: "bg-purple-100 text-purple-700",
  T1: "bg-black text-red-500",
};

const DEFAULT_COLOR = "bg-slate-100 text-slate-600";

export function memberBadgeClass(members: string): string {
  const first = members.split(",")[0]?.trim();
  return (first && MEMBER_COLORS[first]) || DEFAULT_COLOR;
}

// Chart-safe hex equivalents of the badge colors above (validated for categorical use).
export const MEMBER_CHART_COLORS: Record<string, string> = {
  Faker: "#ef4444",
  Oner: "#22c55e",
  Keria: "#ec4899",
  Doran: "#f59e0b",
  Peyz: "#a855f7",
  T1: "#1d4ed8",
};
