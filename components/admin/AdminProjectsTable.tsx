"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectDTO } from "@/lib/types";
import { CATEGORIES, MEMBERS, STATUSES } from "@/lib/constants";
import { dayLabel } from "@/lib/date";
import { matchesFilters } from "@/lib/filterProjects";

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
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên project..."
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm flex-1 min-w-[200px]"
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
          <option value="">Tất cả category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
          <option value="">Tất cả status</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select value={member} onChange={(e) => setMember(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
          <option value="">Tất cả member</option>
          {MEMBERS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select value={visibility} onChange={(e) => setVisibility(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
          <option value="">Hiện + Ẩn</option>
          <option value="visible">Đang hiện</option>
          <option value="hidden">Đã ẩn</option>
        </select>
        <select value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
          <option value="">Tất cả tháng</option>
          {availableMonths.map((m) => (
            <option key={m} value={m}>Tháng {m}</option>
          ))}
        </select>
        <input
          type="date"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
        />
        {(month || day) && (
          <button
            type="button"
            onClick={() => {
              setMonth("");
              setDay("");
            }}
            className="text-sm text-slate-500 hover:text-red-500 px-2"
          >
            Xoá lọc ngày
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-brand-cyan/30 bg-white overflow-hidden">
        <div className="overflow-x-auto table-scroll">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-500">
              <tr>
                <th className="px-3 py-3 whitespace-nowrap">Project</th>
                <th className="px-3 py-3 whitespace-nowrap">Project by</th>
                <th className="px-3 py-3 whitespace-nowrap">Member</th>
                <th className="px-3 py-3 whitespace-nowrap">Category</th>
                <th className="px-3 py-3 whitespace-nowrap">Ngày</th>
                <th className="px-3 py-3 whitespace-nowrap">Status</th>
                <th className="px-3 py-3 whitespace-nowrap">Khu vực</th>
                <th className="px-3 py-3 whitespace-nowrap">Hiển thị</th>
                <th className="px-3 py-3 whitespace-nowrap"></th>
              </tr>
            </thead>
            <tbody>
              {paged.map((p) => (
                <tr key={p.id} className={`border-t border-slate-100 ${p.hidden ? "opacity-50" : ""}`}>
                  <td className="px-3 py-3 font-medium max-w-[220px] truncate">{p.name}</td>
                  <td className="px-3 py-3 max-w-[120px] truncate">{p.organizer ?? "-"}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{p.members}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{p.category}{p.promoType ? ` (${p.promoType})` : ""}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{dayLabel(p.startDate, p.endDate) ?? "-"}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{p.status}</td>
                  <td className="px-3 py-3 max-w-[140px] truncate">{p.region || p.country}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleHidden(p)}
                      disabled={togglingId === p.id}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full disabled:opacity-50 ${
                        p.hidden ? "bg-slate-200 text-slate-600" : "bg-brand-cyan/15 text-brand-blue"
                      }`}
                    >
                      {p.hidden ? "Đã ẩn" : "Đang hiện"}
                    </button>
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    <Link href={`/admin/projects/${p.id}/edit`} className="text-brand-blue hover:underline mr-3">
                      Sửa
                    </Link>
                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:underline">
                      Xoá
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-slate-400">
                    Không có project nào khớp bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>Hiện</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="rounded-lg border border-slate-200 px-2 py-1"
          >
            {[10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <span>/ trang · {filtered.length} project</span>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              ‹ Trước
            </button>
            <span className="text-sm text-slate-500">
              Trang {safePage}/{totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Sau ›
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
