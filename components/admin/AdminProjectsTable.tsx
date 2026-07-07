"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectDTO } from "@/lib/types";

export default function AdminProjectsTable({ projects }: { projects: ProjectDTO[] }) {
  const router = useRouter();

  async function handleDelete(id: string) {
    if (!confirm("Xoá project này?")) return;
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="rounded-2xl border border-brand-cyan/30 bg-white overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-slate-500">
          <tr>
            <th className="px-4 py-3">Project</th>
            <th className="px-4 py-3">Member</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Khu vực</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id} className="border-t border-slate-100">
              <td className="px-4 py-3 font-medium max-w-xs truncate">{p.name}</td>
              <td className="px-4 py-3">{p.members}</td>
              <td className="px-4 py-3">{p.category}{p.promoType ? ` (${p.promoType})` : ""}</td>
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
          {projects.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                Chưa có project nào.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
