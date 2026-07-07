"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectDTO } from "@/lib/types";
import { CATEGORIES, MEMBERS, STATUSES } from "@/lib/constants";
import { dayLabel, monthLabel } from "@/lib/date";

export default function AdminProjectsTable({ projects }: { projects: ProjectDTO[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [member, setMember] = useState("");

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (category && p.category !== category) return false;
      if (status && p.status !== status) return false;
      if (member && !p.members.split(",").map((m) => m.trim()).includes(member)) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [projects, category, status, member, search]);

  async function handleDelete(id: string) {
    if (!confirm("Xoá project này?")) return;
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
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
      </div>

      <div className="rounded-2xl border border-brand-cyan/30 bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Tháng</th>
              <th className="px-4 py-3">Ngày</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Khu vực</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium max-w-xs truncate">{p.name}</td>
                <td className="px-4 py-3">{p.members}</td>
                <td className="px-4 py-3">{p.category}{p.promoType ? ` (${p.promoType})` : ""}</td>
                <td className="px-4 py-3 whitespace-nowrap">{monthLabel(p.startDate) ?? "-"}</td>
                <td className="px-4 py-3 whitespace-nowrap">{dayLabel(p.startDate, p.endDate) ?? "-"}</td>
                <td className="px-4 py-3">{p.status}</td>
                <td className="px-4 py-3">{p.region}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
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
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  Không có project nào khớp bộ lọc.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
