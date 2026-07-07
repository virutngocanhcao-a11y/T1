"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, computeStatus, COUNTRIES, MEMBERS, PROMO_TYPES } from "@/lib/constants";
import type { ProjectDTO } from "@/lib/types";

type Props = {
  initial?: ProjectDTO & { startDateValue?: string; endDateValue?: string };
  projectId?: string;
};

const CUSTOM_COUNTRIES_KEY = "t1_custom_countries";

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
  const [customCountries, setCustomCountries] = useState<string[]>([]);
  const [addingCountry, setAddingCountry] = useState(false);
  const [newCountry, setNewCountry] = useState("");
  const [note, setNote] = useState(initial?.note ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(CUSTOM_COUNTRIES_KEY);
    if (stored) setCustomCountries(JSON.parse(stored));
  }, []);

  const countryOptions = [...COUNTRIES, ...customCountries.filter((c) => !(COUNTRIES as readonly string[]).includes(c))];

  function toggleCountry(c: string) {
    setCountries((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function handleAddCountry() {
    const value = newCountry.trim();
    if (!value) {
      setAddingCountry(false);
      return;
    }
    if (!countryOptions.includes(value)) {
      const updated = [...customCountries, value];
      setCustomCountries(updated);
      localStorage.setItem(CUSTOM_COUNTRIES_KEY, JSON.stringify(updated));
    }
    setCountries((prev) => (prev.includes(value) ? prev : [...prev, value]));
    setNewCountry("");
    setAddingCountry(false);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    const uploaded: string[] = [];
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      if (res.ok) {
        const data = await res.json();
        uploaded.push(data.url);
      } else {
        const data = await res.json().catch(() => ({}));
        setUploadError(data.error ?? "Upload ảnh thất bại.");
      }
    }
    setImages((prev) => [...prev, ...uploaded]);
    setUploading(false);
    e.target.value = "";
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((u) => u !== url));
  }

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
        <label className="block text-sm font-medium mb-1">Organizer (By)</label>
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
        <div>
          <label className="block text-sm font-medium mb-1">Country tab (chọn được nhiều nước)</label>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            {countryOptions.map((c) => {
              const active = countries.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCountry(c)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    active ? "bg-brand-cyan text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {c}
                </button>
              );
            })}

            {addingCountry ? (
              <div className="flex gap-1">
                <input
                  autoFocus
                  value={newCountry}
                  onChange={(e) => setNewCountry(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCountry();
                    }
                    if (e.key === "Escape") {
                      setAddingCountry(false);
                      setNewCountry("");
                    }
                  }}
                  placeholder="Tên country mới"
                  className="rounded-lg border border-slate-200 px-2 py-1 text-xs w-32"
                />
                <button type="button" onClick={handleAddCountry} className="rounded-lg bg-brand-blue text-white text-xs px-2">
                  OK
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAddingCountry(true)}
                title="Thêm country mới"
                className="w-7 h-7 rounded-full border border-brand-cyan/40 text-brand-blue font-bold hover:bg-brand-cyan/10"
              >
                +
              </button>
            )}
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Ghi chú</label>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" rows={2} />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Hình ảnh</label>
        <input type="file" accept="image/*" multiple onChange={handleFileChange} className="text-sm" />
        {uploading && <p className="text-xs text-slate-400 mt-1">Đang upload...</p>}
        {uploadError && <p className="text-xs text-red-500 mt-1">{uploadError}</p>}
        <div className="flex flex-wrap gap-2 mt-2">
          {images.map((url) => (
            <div key={url} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="w-20 h-20 object-cover rounded-lg border" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button disabled={saving || uploading} className="rounded-full bg-brand-blue text-white font-medium px-6 py-2 disabled:opacity-50">
        {saving ? "Đang lưu..." : "Lưu project"}
      </button>
    </form>
  );
}
