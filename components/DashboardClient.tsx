"use client";

import { useEffect, useMemo, useState } from "react";
import ProjectCard from "./ProjectCard";
import FilterGroup from "./FilterGroup";
import VisitorCounter from "./VisitorCounter";
import SubmitProjectModal from "./SubmitProjectModal";
import HeroBanner from "./HeroBanner";
import type { ProjectDTO } from "@/lib/types";
import { CATEGORIES, MEMBERS, REGIONS, STATUSES, computeStatus } from "@/lib/constants";
import { matchesFilters } from "@/lib/filterProjects";

const PAGE_SIZE = 12;

export default function DashboardClient({ projects: initialProjects }: { projects: ProjectDTO[] }) {
  // The page is cached for hours, so the server-computed status can be stale.
  // Recompute it in the browser after hydration (keeps server/client markup identical).
  const [projects, setProjects] = useState(initialProjects);
  useEffect(() => {
    setProjects(
      initialProjects.map((p) => ({
        ...p,
        status: computeStatus(p.startDate ? new Date(p.startDate) : null, p.endDate ? new Date(p.endDate) : null),
      }))
    );
  }, [initialProjects]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [member, setMember] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [region, setRegion] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("asc");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const availableRegions = useMemo(() => {
    const tags = new Set<string>();
    for (const p of projects) {
      for (const t of p.region.split(",").map((s) => s.trim()).filter(Boolean)) tags.add(t);
    }
    const base = REGIONS.filter((r) => tags.has(r));
    const extra = [...tags].filter((t) => !(REGIONS as readonly string[]).includes(t)).sort();
    return [...base, ...extra];
  }, [projects]);

  const filtered = useMemo(() => {
    const result = projects.filter((p) => {
      if (!matchesFilters(p, { category, member, status, region, search })) return false;
      // Ended projects auto-hide from the default view; still reachable by explicitly picking the End status filter.
      if (!status && p.status === "END") return false;
      return true;
    });
    result.sort((a, b) => {
      const ta = a.startDate ? new Date(a.startDate).getTime() : 0;
      const tb = b.startDate ? new Date(b.startDate).getTime() : 0;
      return sortOrder === "desc" ? tb - ta : ta - tb;
    });
    return result;
  }, [projects, category, member, status, region, search, sortOrder]);

  const activeLeds = filtered.filter((p) => p.status === "RUNNING").length;

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, member, status, region, search, sortOrder]);

  const visibleProjects = filtered.slice(0, visibleCount);

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-brand-blue flex items-center justify-center text-white font-bold">T1</div>
          <nav className="flex gap-5 text-sm font-medium text-slate-600">
            <button
              onClick={() => setCategory(null)}
              className={category === null ? "text-slate-900 font-semibold" : "hover:text-slate-900"}
            >
              Tất cả
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(category === c ? null : c)}
                className={category === c ? "text-brand-blue font-semibold" : "hover:text-slate-900"}
              >
                {c}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
            className="rounded-full border border-slate-200 px-4 py-1.5 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-brand-cyan"
          />
          <SubmitProjectModal />
        </div>
      </header>

      <HeroBanner />

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">T1 2026 Fan Project Archive</h1>
        <div className="flex gap-2 text-sm">
          <span className="rounded-full border border-brand-cyan/40 bg-white px-4 py-1.5">
            Total Projects: <b>{filtered.length}</b>
          </span>
          <span className="rounded-full border border-brand-cyan/40 bg-white px-4 py-1.5">
            Active: <b>{activeLeds}</b>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <FilterGroup title="Member" options={MEMBERS} value={member as any} onChange={setMember} />
        <FilterGroup title="Status" options={STATUSES} value={status as any} onChange={setStatus} />
        <div className="rounded-2xl border border-brand-cyan/30 bg-white px-3 py-3 flex-1 min-w-[220px]">
          <p className="text-xs font-semibold text-slate-500 mb-2">Region</p>
          <select
            value={region ?? ""}
            onChange={(e) => setRegion(e.target.value || null)}
            className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white"
          >
            <option value="">Tất cả</option>
            {availableRegions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="rounded-2xl border border-brand-cyan/30 bg-white px-3 py-3 flex-1 min-w-[220px]">
          <p className="text-xs font-semibold text-slate-500 mb-2">Sắp xếp theo thời gian</p>
          <div className="flex flex-nowrap gap-1 overflow-x-auto">
            <button
              onClick={() => setSortOrder("desc")}
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                sortOrder === "desc" ? "bg-brand-cyan text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Mới nhất trước
            </button>
            <button
              onClick={() => setSortOrder("asc")}
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                sortOrder === "asc" ? "bg-brand-cyan text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Cũ nhất trước
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleProjects.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full text-center text-slate-400 py-12">Không có project nào khớp bộ lọc.</p>
        )}
      </div>

      {visibleCount < filtered.length && (
        <div className="flex justify-center mt-6">
          <button
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="rounded-full px-6 py-2 text-sm font-medium text-slate-500 hover:text-brand-blue hover:bg-brand-cyan/10 transition-colors"
          >
            Xem thêm ({filtered.length - visibleCount} project)
          </button>
        </div>
      )}

      <VisitorCounter />
    </div>
  );
}
