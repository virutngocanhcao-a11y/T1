const MEMBER_COLORS: Record<string, string> = {
  Faker: "bg-red-100 text-red-700",
  Oner: "bg-purple-100 text-purple-700",
  Keria: "bg-pink-100 text-pink-700",
  Doran: "bg-amber-100 text-amber-700",
  Peyz: "bg-teal-100 text-teal-700",
  T1: "bg-blue-100 text-blue-700",
};

const DEFAULT_COLOR = "bg-slate-100 text-slate-600";

export function memberBadgeClass(members: string): string {
  const first = members.split(",")[0]?.trim();
  return (first && MEMBER_COLORS[first]) || DEFAULT_COLOR;
}
