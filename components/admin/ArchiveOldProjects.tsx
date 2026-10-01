"use client";

import { useEffect, useState } from "react";

type PreviewProject = { id: string; name: string; refDate: string; imageCount: number };
type Preview = { cutoff: string; count: number; projects: PreviewProject[] };

const CONFIRM_WORD = "XOA";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
}

export default function ArchiveOldProjects() {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmText, setConfirmText] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ count: number; backupUrl: string | null } | null>(null);

  function loadPreview() {
    setLoading(true);
    fetch("/api/admin/archive")
      .then((res) => res.json())
      .then((data) => setPreview(data))
      .catch(() => setError("Không tải được danh sách."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadPreview();
  }, []);

  async function handleArchive() {
    setRunning(true);
    setError(null);
    const res = await fetch("/api/admin/archive", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setRunning(false);
    if (!res.ok) {
      setError(data.error ?? "Thao tác thất bại, thử lại.");
      return;
    }
    setResult({ count: data.count, backupUrl: data.backupUrl });
    setConfirmText("");
    loadPreview();
  }

  if (loading) {
    return <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-400">Đang tải...</div>;
  }

  if (!preview) {
    return <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-red-500">Lỗi tải dữ liệu.</div>;
  }

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Project có ngày hiệu lực (ngày kết thúc, hoặc ngày bắt đầu nếu không có ngày kết thúc) trước{" "}
        <b>{formatDate(preview.cutoff)}</b> (hơn 365 ngày) sẽ được xuất ra file Excel backup, sau đó xoá ảnh trên
        Cloudflare và xoá khỏi hệ thống. <b>Không thể hoàn tác.</b>
      </div>

      {result && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          Đã dọn xong {result.count} project.{" "}
          {result.backupUrl && (
            <a href={result.backupUrl} target="_blank" rel="noreferrer" className="font-semibold underline">
              Tải file backup
            </a>
          )}
        </div>
      )}

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <p className="font-semibold text-gray-900">{preview.count} project đủ điều kiện dọn</p>
        </div>

        {preview.count === 0 ? (
          <p className="px-5 py-10 text-center text-gray-400">Chưa có project nào cũ hơn 365 ngày.</p>
        ) : (
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
            {preview.projects.map((p) => (
              <div key={p.id} className="px-5 py-3 flex items-center justify-between text-sm">
                <span className="text-gray-800 truncate max-w-[60%]">{p.name}</span>
                <span className="text-gray-400">
                  {formatDate(p.refDate)} · {p.imageCount} ảnh
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {preview.count > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Gõ <b>{CONFIRM_WORD}</b> để xác nhận xoá {preview.count} project trên
          </label>
          <div className="flex gap-3">
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300"
              placeholder={CONFIRM_WORD}
            />
            <button
              onClick={handleArchive}
              disabled={confirmText !== CONFIRM_WORD || running}
              className="rounded-lg bg-red-600 text-white text-sm font-medium px-5 py-2.5 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {running ? "Đang xử lý..." : `Xuất backup & xoá ${preview.count} project`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
