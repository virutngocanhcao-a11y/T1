"use client";

import { useEffect, useState } from "react";
import { AD_TITLE, LEFT_AD_POSITIONS, RIGHT_AD_POSITIONS, isValidAdLink, type AdSlotDTO } from "@/lib/ads";

function AdSlotEditor({
  slot,
  onChange,
}: {
  slot: AdSlotDTO;
  onChange: (next: AdSlotDTO) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const linkInvalid = !!slot.linkUrl && !isValidAdLink(slot.linkUrl);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: form });
    const data = await res.json().catch(() => ({}));
    if (res.ok) onChange({ ...slot, imageUrl: data.url });
    else setUploadError(data.error ?? "Upload ảnh thất bại.");
    setUploading(false);
    e.target.value = "";
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
      <p className="text-sm font-semibold text-gray-900">Vị trí {slot.position}</p>

      {slot.imageUrl ? (
        <div className="relative w-32">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slot.imageUrl} alt="" className="w-32 h-auto rounded-lg border border-gray-200" />
          <button
            type="button"
            onClick={() => onChange({ ...slot, imageUrl: null })}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
          >
            ×
          </button>
        </div>
      ) : (
        <p className="text-xs text-gray-400">Chưa có ảnh — vị trí này đang ẩn.</p>
      )}

      <label className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-500 hover:bg-gray-100 cursor-pointer transition-colors">
        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        {slot.imageUrl ? "Đổi ảnh banner" : "Chọn ảnh banner"}
      </label>
      {uploading && <p className="text-xs text-gray-400">Đang upload...</p>}
      {uploadError && <p className="text-xs text-red-500">{uploadError}</p>}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Link chuyển tiếp (URL)</label>
        <input
          value={slot.linkUrl ?? ""}
          onChange={(e) => onChange({ ...slot, linkUrl: e.target.value || null })}
          placeholder="https://..."
          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
            linkInvalid
              ? "border-red-300 focus:ring-red-200"
              : "border-gray-200 focus:ring-indigo-200 focus:border-indigo-300"
          }`}
        />
        {linkInvalid && <p className="text-xs text-red-500 mt-1">Link cần bắt đầu bằng http:// hoặc https://</p>}
      </div>
    </div>
  );
}

export default function AdsManager() {
  const [slots, setSlots] = useState<AdSlotDTO[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/ads")
      .then((res) => res.json())
      .then((data) => setSlots(data.slots))
      .catch(() => setError("Không tải được dữ liệu quảng cáo."));
  }, []);

  function updateSlot(next: AdSlotDTO) {
    setSaved(false);
    setSlots((prev) => prev && prev.map((s) => (s.position === next.position ? next : s)));
  }

  async function handleSave() {
    if (!slots) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    const res = await fetch("/api/admin/ads", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slots }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error ?? "Lưu thất bại, thử lại.");
      return;
    }
    setSlots(data.slots);
    setSaved(true);
  }

  if (!slots) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-400">
        {error ?? "Đang tải..."}
      </div>
    );
  }

  const hasInvalidLink = slots.some((s) => s.linkUrl && !isValidAdLink(s.linkUrl));

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
        Banner hiển thị cố định hai bên lề trang chủ và trang chi tiết project (chỉ trên màn hình rộng), dưới tiêu đề{" "}
        <b>{AD_TITLE}</b>. Vị trí trống sẽ tự ẩn. Nên dùng ảnh dọc, rộng khoảng 160–320px.
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {saved && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          Đã lưu quảng cáo.
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        {[
          { title: "Lề trái", positions: LEFT_AD_POSITIONS },
          { title: "Lề phải", positions: RIGHT_AD_POSITIONS },
        ].map((side) => (
          <div key={side.title} className="space-y-3">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{side.title}</p>
            {slots
              .filter((s) => side.positions.includes(s.position))
              .map((s) => (
                <AdSlotEditor key={s.position} slot={s} onChange={updateSlot} />
              ))}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving || hasInvalidLink}
          className="rounded-lg bg-indigo-600 text-white text-sm font-medium px-5 py-2.5 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? "Đang lưu..." : "Lưu quảng cáo"}
        </button>
      </div>
    </div>
  );
}
