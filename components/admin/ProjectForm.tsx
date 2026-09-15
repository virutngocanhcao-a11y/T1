"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, computeStatus, MEMBERS, PROMO_TYPES, REGIONS } from "@/lib/constants";
import type { ProjectDTO } from "@/lib/types";
import RegionPicker from "./RegionPicker";
import MemberPicker from "./MemberPicker";
import ImageUploader from "./ImageUploader";

type Props = {
  initial?: ProjectDTO & { startDateValue?: string; endDateValue?: string };
  projectId?: string;
};

const inputClass =
  "w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-300";
const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

export default function ProjectForm({ initial, projectId }: Props) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [organizer, setOrganizer] = useState(initial?.organizer ?? "");
  const [members, setMembers] = useState<string[]>(
    initial?.members ? initial.members.split(",").map((m) => m.trim()).filter(Boolean) : [MEMBERS[0]]
  );
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [promoType, setPromoType] = useState(initial?.promoType ?? PROMO_TYPES[0]);
  const [startDate, setStartDate] = useState(initial?.startDateValue ?? "");
  const [endDate, setEndDate] = useState(initial?.endDateValue ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [regions, setRegions] = useState<string[]>(
    initial?.region ? initial.region.split(",").map((c) => c.trim()).filter(Boolean) : [REGIONS[0]]
  );
  const [note, setNote] = useState(initial?.note ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      name,
      organizer,
      members: members.join(", "),
      category,
      promoType: category === "ADS" ? promoType : null,
      startDate: startDate || null,
      endDate: endDate || null,
      timeLabel: startDate && endDate && startDate !== endDate ? `${startDate} - ${endDate}` : startDate,
      address,
      region: regions.join(", "),
      note,
      images,
    };
    const url = projectId ? `/api/admin/projects/${projectId}` : "/api/admin/projects";
    const method = projectId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!res.ok) {
      setError("Lưu thất bại, thử lại.");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl">
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Thông tin project</h2>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className={labelClass}>Tên project</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Project by</label>
            <input value={organizer} onChange={(e) => setOrganizer(e.target.value)} className={inputClass} />
          </div>

          <MemberPicker value={members} onChange={setMembers} />

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            {category === "ADS" && (
              <div>
                <label className={labelClass}>Loại ADS</label>
                <select value={promoType} onChange={(e) => setPromoType(e.target.value)} className={inputClass}>
                  {PROMO_TYPES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Ngày bắt đầu</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Ngày kết thúc</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Status (tự động theo ngày)</label>
            <span className="inline-block text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-600">
              {computeStatus(startDate ? new Date(startDate) : null, endDate ? new Date(endDate) : null)}
            </span>
          </div>

          <div>
            <label className={labelClass}>Địa chỉ</label>
            <textarea value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} rows={2} />
          </div>

          <RegionPicker value={regions} onChange={setRegions} />

          <div>
            <label className={labelClass}>Ghi chú</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} rows={2} />
          </div>

          <ImageUploader value={images} onChange={setImages} />
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

      <div className="mt-5 flex gap-3">
        <button
          disabled={saving}
          className="rounded-lg bg-indigo-600 text-white font-medium px-5 py-2.5 text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {saving ? "Đang lưu..." : "Lưu project"}
        </button>
      </div>
    </form>
  );
}
