"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectDTO } from "@/lib/types";
import { CATEGORIES, MEMBERS, STATUSES } from "@/lib/constants";
import { dayLabel } from "@/lib/date";
import { matchesFilters } from "@/lib/filterProjects";
import { EyeIcon, EyeOffIcon, PencilIcon, SearchIcon, TrashIcon } from "./icons";

const STATUS_BADGE: Record<string, string> = {
  RUNNING: "bg-green-50 text-green-600",
  UPCOMING: "bg-amber-50 text-amber-600",
  END: "bg-gray-100 text-gray-500",
};

const inputClass =
  "rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300";

function pageWindow(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | "...")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) result.push("...");
    result.push(p);
    prev = p;
  }
  return result;
}

export default function AdminProjectsTable({ projects }: { projects: ProjectDTO[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [member, setMember] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [visibility, setVisibility] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (!matchesFilters(p, { category, status, member, search })) return false;
      if (visibility === "visible" && p.hidden) return false;
      if (visibility === "hidden" && !p.hidden) return false;
      if (month) {
        const start = p.startDate ? new Date(p.startDate) : null;
        if (!start || start.getUTCMonth() + 1 !== Number(month)) return false;
      }
      if (day) {
        const target = new Date(day + "T00:00:00Z").getTime();
        const start = p.startDate ? new Date(p.startDate).getTime() : null;
        const end = p.endDate ? new Date(p.endDate).getTime() : start;
        if (start === null || target < start || target > (end ?? start)) return false;
      }
      return true;
    });
  }, [projects, category, status, member, search, month, day, visibility]);

  useEffect(() => {
    setPage(1);
  }, [category, status, member, search, month, day, visibility, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const rangeStart = filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(safePage * pageSize, filtered.length);

  const availableMonths = useMemo(() => {
    const months = new Set<number>();
    for (const p of projects) {
      if (p.startDate) months.add(new Date(p.startDate).getUTCMonth() + 1);
    }
    return [...months].sort((a, b) => a - b);
  }, [projects]);

  async function handleDelete(id: string) {
    if (!confirm("Xoá project này?")) return;
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function handleToggleHidden(p: ProjectDTO) {
    setTogglingId(p.id);
    await fetch(`/api/admin/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hidden: !p.hidden }),
    });
    setTogglingId(null);
    router.refresh();
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-gray-200 flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <SearchIcon className="w-4 h-4" />
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên project..."
            className={`${inputClass} w-full pl-9`}
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
          <option value="">Tất cả category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
          <option value="">Tất cả status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select value={member} onChange={(e) => setMember(e.target.value)} className={inputClass}>
          <option value="">Tất cả member</option>
          {MEMBERS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select value={visibility} onChange={(e) => setVisibility(e.target.value)} className={inputClass}>
          <option value="">Hiện + Ẩn</option>
          <option value="visible">Đang hiện</option>
          <option value="hidden">Đã ẩn</option>
        </select>
        <select value={month} onChange={(e) => setMonth(e.target.value)} className={inputClass}>
          <option value="">Tất cả tháng</option>
          {availableMonths.map((m) => (
            <option key={m} value={m}>Tháng {m}</option>
          ))}
        </select>
        <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className={inputClass} />
        {(month || day) && (
          <button
            type="button"
            onClick={() => {
              setMonth("");
              setDay("");
            }}
            className="text-sm text-gray-400 hover:text-red-500 px-2"
          >
            Xoá lọc ngày
          </button>
        )}
      </div>

      <div className="overflow-x-auto table-scroll">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500 text-xs uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap">Project</th>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap">Project by</th>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap">Member</th>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap">Category</th>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap">Ngày</th>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap">Status</th>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap">Khu vực</th>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap">Hiển thị</th>
              <th className="px-4 py-3.5 font-medium whitespace-nowrap text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((p) => (
              <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${p.hidden ? "opacity-50" : ""}`}>
                <td className="px-4 py-3.5 font-medium text-gray-800 max-w-[220px]">
                  <p className="truncate">{p.name}</p>
                  <span
                    className={`inline-block mt-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      p.source === "submission" ? "bg-purple-50 text-purple-600" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {p.source === "submission" ? "Đề xuất" : "Admin"}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-gray-500 max-w-[120px] truncate">{p.organizer ?? "-"}</td>
                <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">{p.members}</td>
                <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">
                  {p.category}
                  {p.promoType ? ` (${p.promoType})` : ""}
                </td>
                <td className="px-4 py-3.5 text-gray-500 whitespace-nowrap">{dayLabel(p.startDate, p.endDate) ?? "-"}</td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_BADGE[p.status] ?? "bg-gray-100 text-gray-500"}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-gray-500 max-w-[140px] truncate">{p.region}</td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <button
                    onClick={() => handleToggleHidden(p)}
                    disabled={togglingId === p.id}
                    className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full disabled:opacity-50 ${
                      p.hidden ? "bg-gray-100 text-gray-500" : "bg-indigo-50 text-indigo-600"
                    }`}
                  >
                    {p.hidden ? <EyeOffIcon className="w-3.5 h-3.5" /> : <EyeIcon className="w-3.5 h-3.5" />}
                    {p.hidden ? "Đã ẩn" : "Đang hiện"}
                  </button>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/admin/projects/${p.id}/edit`}
                      title="Sửa"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      <PencilIcon />
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id)}
                      title="Xoá"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-gray-400">
                  Không có project nào khớp bộ lọc.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-4 border-t border-gray-200">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>Hiện</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="rounded-lg border border-gray-200 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {[10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <span>
            entries · Showing {rangeStart} to {rangeEnd} of {filtered.length}
          </span>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Previous
            </button>
            {pageWindow(safePage, totalPages).map((p, i) =>
              p === "..." ? (
                <span key={`dots-${i}`} className="px-2 text-gray-400 text-sm">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    p === safePage ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
