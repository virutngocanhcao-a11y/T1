"use client";

import { useState } from "react";
import { CATEGORIES, MEMBERS } from "@/lib/constants";
import MemberPicker from "@/components/admin/MemberPicker";
import RegionPicker from "@/components/admin/RegionPicker";

const inputClass =
  "w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-cyan";
const labelClass = "block text-sm font-medium text-slate-700 mb-1.5";

export default function SubmitProjectModal() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [members, setMembers] = useState<string[]>([MEMBERS[0]]);
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [regions, setRegions] = useState<string[]>([]);
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function reset() {
    setName("");
    setOrganizer("");
    setMembers([MEMBERS[0]]);
    setCategory(CATEGORIES[0]);
    setStartDate("");
    setEndDate("");
    setRegions([]);
    setAddress("");
    setNote("");
    setError(null);
    setDone(false);
  }

  function close() {
    setOpen(false);
    reset();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (regions.length === 0) {
      setError("Chọn ít nhất 1 khu vực.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/submit-project", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        organizer,
        members,
        category,
        startDate: startDate || null,
        endDate: endDate || null,
        region: regions,
        address,
        note,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      setError("Gửi thất bại, kiểm tra lại thông tin và thử lại.");
      return;
    }
    setDone(true);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-full bg-brand-blue text-white text-sm font-medium px-4 py-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
      >
        + Đề xuất project
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={close}>
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {done ? (
              <div className="text-center py-8">
                <p className="text-lg font-semibold text-slate-800 mb-2">Cảm ơn bạn!</p>
                <p className="text-sm text-slate-500 mb-6">
                  Thông tin project đã được gửi và đang chờ admin duyệt trước khi hiển thị công khai.
                </p>
                <button
                  onClick={close}
                  className="rounded-full bg-brand-blue text-white text-sm font-medium px-5 py-2"
                >
                  Đóng
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h2 className="text-lg font-bold text-slate-900 mb-1">Đề xuất project sắp tới</h2>
                <p className="text-sm text-slate-500 mb-5">
                  Điền thông tin project bạn biết, admin sẽ xem xét và đăng lên trang chủ nếu phù hợp.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>Tên project *</label>
                    <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
                  </div>

                  <div>
                    <label className={labelClass}>Project by / liên hệ</label>
                    <input value={organizer} onChange={(e) => setOrganizer(e.target.value)} className={inputClass} />
                  </div>

                  <MemberPicker value={members} onChange={setMembers} />

                  <div>
                    <label className={labelClass}>Category *</label>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Ngày bắt đầu</label>
                      <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Ngày kết thúc</label>
                      <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
                    </div>
                  </div>

                  <RegionPicker value={regions} onChange={setRegions} />

                  <div>
                    <label className={labelClass}>Địa chỉ</label>
                    <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} />
                  </div>

                  <div>
                    <label className={labelClass}>Ghi chú thêm</label>
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} rows={2} />
                  </div>
                </div>

                {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

                <div className="mt-5 flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-brand-blue text-white font-medium px-5 py-2.5 text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
                  >
                    {submitting ? "Đang gửi..." : "Gửi thông tin"}
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-full border border-slate-200 text-slate-600 font-medium px-5 py-2.5 text-sm hover:bg-slate-50"
                  >
                    Huỷ
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
