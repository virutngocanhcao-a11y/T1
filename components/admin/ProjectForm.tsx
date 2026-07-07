"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, computeStatus, COUNTRIES, MEMBERS, PROMO_TYPES } from "@/lib/constants";
import type { ProjectDTO } from "@/lib/types";
import CountryPicker from "./CountryPicker";
import ImageUploader from "./ImageUploader";

type Props = {
  initial?: ProjectDTO & { startDateValue?: string; endDateValue?: string };
  projectId?: string;
};

export default function ProjectForm({ initial, projectId }: Props) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [organizer, setOrganizer] = useState(initial?.organizer ?? "");
  const [members, setMembers] = useState(initial?.members ?? MEMBERS[0]);
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [promoType, setPromoType] = useState(initial?.promoType ?? PROMO_TYPES[0]);
  const [startDate, setStartDate] = useState(initial?.startDateValue ?? "");
  const [endDate, setEndDate] = useState(initial?.endDateValue ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [region, setRegion] = useState(initial?.region ?? "");
  const [countries, setCountries] = useState<string[]>(
    initial?.country ? initial.country.split(",").map((c) => c.trim()).filter(Boolean) : [COUNTRIES[0]]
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
      members,
      category,
      promoType: category === "PROMO" ? promoType : null,
      startDate: startDate || null,
      endDate: endDate || null,
      timeLabel: startDate && endDate && startDate !== endDate ? `${startDate} - ${endDate}` : startDate,
      address,
      region,
      country: countries.join(", "),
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
    <form onSubmit={handleSubmit} className="rounded-2xl border border-brand-cyan/30 bg-white p-6 space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1">Tên project</label>
        <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Project by</label>
        <input value={organizer} onChange={(e) => setOrganizer(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Member</label>
          <select value={members} onChange={(e) => setMembers(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
            {MEMBERS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {category === "PROMO" && (
        <div>
          <label className="block text-sm font-medium mb-1">Loại PROMO</label>
          <select value={promoType} onChange={(e) => setPromoType(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
            {PROMO_TYPES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Ngày bắt đầu</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Ngày kết thúc</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Status (tự động theo ngày)</label>
        <span className="inline-block text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 text-slate-600">
          {computeStatus(startDate ? new Date(startDate) : null, endDate ? new Date(endDate) : null)}
        </span>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Địa chỉ</label>
        <textarea value={address} onChange={(e) => setAddress(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" rows={2} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Khu vực (vd: HCM, Hà Nội, Seoul...)</label>
          <input required value={region} onChange={(e) => setRegion(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <CountryPicker value={countries} onChange={setCountries} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Ghi chú</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" rows={2} />
      </div>

      <ImageUploader value={images} onChange={setImages} />

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button disabled={saving} className="rounded-full bg-brand-blue text-white font-medium px-6 py-2 disabled:opacity-50">
        {saving ? "Đang lưu..." : "Lưu project"}
      </button>
    </form>
  );
}
