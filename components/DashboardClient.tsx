"use client";

import { useMemo, useState } from "react";
import ProjectCard from "./ProjectCard";
import type { ProjectDTO } from "@/lib/types";
import { CATEGORIES, COUNTRIES, MEMBERS, STATUSES } from "@/lib/constants";

function Pill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
        active ? "bg-brand-cyan text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {label}
    </button>
  );
}

function FilterGroup<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: readonly T[];
  value: T | null;
  onChange: (v: T | null) => void;
}) {
  return (
    <div className="rounded-2xl border border-brand-cyan/30 bg-white px-4 py-3 flex-1 min-w-[220px]">
      <p className="text-xs font-semibold text-slate-500 mb-2">{title}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <Pill key={opt} label={opt} active={value === opt} onClick={() => onChange(value === opt ? null : opt)} />
        ))}
      </div>
    </div>
  );
}

export default function DashboardClient({ projects }: { projects: ProjectDTO[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [member, setMember] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (category && p.category !== category) return false;
      if (member && !p.members.split(",").map((m) => m.trim()).includes(member)) return false;
      if (status && p.status !== status) return false;
      if (country && !p.country.split(",").map((c) => c.trim()).includes(country)) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [projects, category, member, status, country, search]);

  const activeLeds = projects.filter((p) => p.status === "RUNNING").length;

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
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search"
          className="rounded-full border border-slate-200 px-4 py-1.5 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-brand-cyan"
        />
      </header>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">T1 2026 Fan Project Archive</h1>
        <div className="flex gap-2 text-sm">
          <span className="rounded-full border border-brand-cyan/40 bg-white px-4 py-1.5">
            Total Projects: <b>{projects.length}</b>
          </span>
          <span className="rounded-full border border-brand-cyan/40 bg-white px-4 py-1.5">
            Active LEDs: <b>{activeLeds}</b>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <FilterGroup title="Member" options={MEMBERS} value={member as any} onChange={setMember} />
        <FilterGroup title="Status" options={STATUSES} value={status as any} onChange={setStatus} />
        <FilterGroup title="Region" options={COUNTRIES} value={country as any} onChange={setCountry} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full text-center text-slate-400 py-12">Không có project nào khớp bộ lọc.</p>
        )}
      </div>
    </div>
  );
}
