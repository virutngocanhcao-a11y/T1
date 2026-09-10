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
