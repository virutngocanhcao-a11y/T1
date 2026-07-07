"use client";

import { useState } from "react";

export default function ImageUploader({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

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
    onChange([...value, ...uploaded]);
    setUploading(false);
    e.target.value = "";
  }

  function removeImage(url: string) {
    onChange(value.filter((u) => u !== url));
  }

  return (
    <div>
      <label className="block text-sm font-medium mb-1">Hình ảnh</label>
      <input type="file" accept="image/*" multiple onChange={handleFileChange} className="text-sm" />
      {uploading && <p className="text-xs text-slate-400 mt-1">Đang upload...</p>}
      {uploadError && <p className="text-xs text-red-500 mt-1">{uploadError}</p>}
      <div className="flex flex-wrap gap-2 mt-2">
        {value.map((url) => (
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
  );
}
