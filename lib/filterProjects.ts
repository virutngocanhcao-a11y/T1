import type { ProjectDTO } from "@/lib/types";

export type ProjectFilters = {
  search?: string;
  category?: string | null;
  status?: string | null;
  member?: string | null;
  region?: string | null;
};

export function hasTag(csv: string, tag: string): boolean {
  return csv
    .split(",")
    .map((v) => v.trim())
    .includes(tag);
}

export function matchesFilters(p: ProjectDTO, filters: ProjectFilters): boolean {
  if (filters.category && p.category !== filters.category) return false;
  if (filters.status && p.status !== filters.status) return false;
  if (filters.member && !hasTag(p.members, filters.member)) return false;
  if (filters.region && !hasTag(p.region, filters.region)) return false;
  if (filters.search && !p.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
  return true;
}
