"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectDTO } from "@/lib/types";
import { dayLabel } from "@/lib/date";
import { PencilIcon, TrashIcon } from "./icons";

export default function PendingSubmissionsList({ projects }: { projects: ProjectDTO[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleApprove(id: string) {
    setBusyId(id);
    await fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hidden: false, pending: false }),
    });
    setBusyId(null);
    router.refresh();
  }

  async function handleReject(id: string) {
    if (!confirm("Từ chối và xoá đề xuất này?")) return;
    setBusyId(id);
    await fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    setBusyId(null);
    router.refresh();
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-400">
        Chưa có đề xuất nào đang chờ duyệt.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {projects.map((p) => (
        <div key={p.id} className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <h3 className="font-semibold text-gray-900">{p.name}</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {p.category} · {p.members} · {p.region}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href={`/admin/projects/${p.id}/edit`}
                title="Sửa"
                className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                <PencilIcon />
              </Link>
              <button
                onClick={() => handleReject(p.id)}
                disabled={busyId === p.id}
                title="Từ chối"
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                <TrashIcon />
              </button>
            </div>
          </div>

          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm mb-4">
            <div className="flex gap-1.5">
              <dt className="text-gray-400">Project by:</dt>
              <dd className="text-gray-700">{p.organizer || "-"}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-gray-400">Ngày:</dt>
              <dd className="text-gray-700">{dayLabel(p.startDate, p.endDate) ?? "-"}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-gray-400">Địa chỉ:</dt>
              <dd className="text-gray-700">{p.address || "-"}</dd>
            </div>
            {p.note && (
              <div className="flex gap-1.5 sm:col-span-2">
                <dt className="text-gray-400 shrink-0">Ghi chú:</dt>
                <dd className="text-gray-700">{p.note}</dd>
              </div>
            )}
          </dl>

          <button
            onClick={() => handleApprove(p.id)}
            disabled={busyId === p.id}
            className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-4 py-2 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            Duyệt & hiển thị
          </button>
        </div>
      ))}
    </div>
  );
}
